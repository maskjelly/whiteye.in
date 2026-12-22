import { createHash, randomBytes } from "node:crypto"
import type { Pipeline } from "./minute-store"

// The rules of the minute. One person presses and the ring is held for one turn (60 s).
// If a different browser presses before the turn ends, the two leave a mark. Nothing a
// visitor sends is stored except the two moments of pressing, so there is nothing to abuse.

export const TURN_MS = 60_000
export const SHOWN = 12 // marks drawn in the row
const KEPT = 200 // marks kept in the store
const FRESH_MS = 10 * 60_000 // how long the ring keeps showing the last meeting
const PER_MINUTE = 4
const PER_DAY = 40

export type Meeting = { a: number; b: number } // when the first and the second person pressed (ms)
export type State = {
  now: number
  hold: { at: number } | null
  meetings: Meeting[] // newest first, at most SHOWN
  count: number | null // null when the store could not be read
}
export type Outcome = "held" | "met" | "same" | "limited"

const HOLD = "minute:hold"
const MET = "minute:met"
const COUNT = "minute:count"

const parseHold = (raw: unknown) => {
  const [token, at] = typeof raw === "string" ? raw.split(":") : []
  return token && Number(at) ? { token, at: Number(at) } : null
}

const parseMeeting = (raw: unknown): Meeting | null => {
  const [a, b] = typeof raw === "string" ? raw.split(":").map(Number) : []
  return a > 0 && b >= a ? { a, b } : null
}

export const quiet = (now: number): State => ({ now, hold: null, meetings: [], count: null })

/** What the image needs, in one round trip. A store failure gives the quiet ring, never an error. */
export async function read(store: Pipeline, now = Date.now()): Promise<State> {
  try {
    const [hold, met, count] = await store([["GET", HOLD], ["LRANGE", MET, 0, SHOWN - 1], ["GET", COUNT]])
    const held = parseHold(hold)
    return {
      now,
      hold: held && now - held.at < TURN_MS ? { at: held.at } : null,
      meetings: (Array.isArray(met) ? met : []).map(parseMeeting).filter((m): m is Meeting => m !== null),
      count: Number(count ?? 0),
    }
  } catch {
    return quiet(now)
  }
}

/** The meeting the ring should still show, if it is recent and nobody is holding. */
export const fresh = (s: State) => (!s.hold && s.meetings[0] && s.now - s.meetings[0].b < FRESH_MS ? s.meetings[0] : null)

/**
 * A press. `token` is the short-lived cookie of whoever opened the current turn, so the
 * same browser cannot meet itself. Returns the outcome and, for a new hold, the token to set.
 */
export async function press(store: Pipeline, token: string | null, now = Date.now()): Promise<{ outcome: Outcome; token?: string }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const mine = randomBytes(9).toString("base64url")
    const [opened] = await store([["SET", HOLD, `${mine}:${now}`, "NX", "PX", TURN_MS]])
    if (opened) return { outcome: "held", token: mine }

    const [current] = await store([["GET", HOLD]])
    const held = parseHold(current)
    if (!held) continue // it ended between the two calls: open a new turn
    if (held.token === token) return { outcome: "same" }

    // GETDEL is atomic, so of several people pressing at once exactly one closes the turn.
    const [taken] = await store([["GETDEL", HOLD]])
    const closed = parseHold(taken)
    if (!closed) continue
    await store([["LPUSH", MET, `${closed.at}:${now}`], ["LTRIM", MET, 0, KEPT - 1], ["INCR", COUNT]])
    return { outcome: "met" }
  }
  return { outcome: "same" }
}

/**
 * Rate limit for presses. The key is a hash of the address salted with the day and a secret;
 * it expires within a day and is never stored anywhere else.
 */
export async function allowed(store: Pipeline, ip: string, secret: string, now = Date.now()): Promise<boolean> {
  const day = new Date(now).toISOString().slice(0, 10)
  const who = createHash("sha256").update(`${day}|${secret}|${ip}`).digest("base64url").slice(0, 16)
  const minuteKey = `minute:rl:${who}:${Math.floor(now / 60_000)}`
  const dayKey = `minute:rl:${who}:${day}`
  const [perMinute, , perDay] = await store([["INCR", minuteKey], ["EXPIRE", minuteKey, 120], ["INCR", dayKey], ["EXPIRE", dayKey, 86_400]])
  return Number(perMinute) <= PER_MINUTE && Number(perDay) <= PER_DAY
}

const BOT = /bot|crawl|spider|slurp|preview|monitor|headless|lighthouse|curl|wget|python|node|axios|go-http|scrapy|facebookexternalhit|whatsapp|gptbot|bytespider/i

/** Only a person clicking a link counts: no crawlers, prefetches, images or scripts on other pages. */
export function isPerson(headers: Headers): boolean {
  const ua = headers.get("user-agent")
  if (!ua || !ua.startsWith("Mozilla/5.0 ") || BOT.test(ua)) return false
  if (/prefetch|prerender/i.test(headers.get("sec-purpose") ?? headers.get("purpose") ?? "")) return false
  const mode = headers.get("sec-fetch-mode")
  if (mode === null) return true // browsers older than fetch metadata
  return mode === "navigate" && headers.get("sec-fetch-dest") === "document" && headers.get("sec-fetch-user") === "?1"
}
