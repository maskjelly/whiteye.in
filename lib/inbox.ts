import { createHash, timingSafeEqual } from "node:crypto"
import { neon } from "@neondatabase/serverless"

// Messages left by people and agents, stored in Postgres (Neon) and read at /inbox.
// Table: messages(id, created_at, kind, from_name, from_email, subject, body, source, user_agent, ip)

export const KINDS = ["message", "email", "note", "link"] as const
export type Kind = (typeof KINDS)[number]

export type NewMessage = {
  kind: Kind
  fromName: string | null
  fromEmail: string | null
  subject: string | null
  body: string
  source: string | null
}

export type StoredMessage = NewMessage & {
  id: number
  createdAt: string
  userAgent: string | null
}

export const LIMITS = { name: 120, email: 254, subject: 200, body: 10_000, source: 500 } as const

const PER_IP_PER_HOUR = 10
const SITE_WIDE_PER_HOUR = 300

export class InboxUnavailableError extends Error {}

function db() {
  const url = process.env.DATABASE_URL
  if (!url) throw new InboxUnavailableError("DATABASE_URL is not set")
  return neon(url)
}

function text(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed ? trimmed.slice(0, max) : null
}

/** Validates loosely-typed input (JSON body, form fields or MCP arguments). */
export function parseMessage(input: Record<string, unknown>): { ok: true; value: NewMessage } | { ok: false; error: string } {
  const raw = input.body ?? input.message
  if (typeof raw !== "string" || !raw.trim()) return { ok: false, error: "`body` is required." }
  if (raw.length > LIMITS.body) return { ok: false, error: `\`body\` must be at most ${LIMITS.body} characters.` }

  const kind = input.kind ?? "message"
  if (!KINDS.includes(kind as Kind)) return { ok: false, error: `\`kind\` must be one of: ${KINDS.join(", ")}.` }

  const fromEmail = text(input.email, LIMITS.email)
  if (fromEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fromEmail)) return { ok: false, error: "`email` is not a valid address." }

  return {
    ok: true,
    value: {
      kind: kind as Kind,
      fromName: text(input.name, LIMITS.name),
      fromEmail,
      subject: text(input.subject, LIMITS.subject),
      body: raw.trim(),
      source: text(input.source, LIMITS.source),
    },
  }
}

// Per-instance limiter, like the other API routes; the site-wide hourly cap below is enforced in the database.
const recent = new Map<string, number[]>()

export function allowedFrom(ip: string): boolean {
  const now = Date.now()
  const list = (recent.get(ip) ?? []).filter((t) => now - t < 3600_000)
  if (list.length >= PER_IP_PER_HOUR) return false
  list.push(now)
  recent.set(ip, list)
  return true
}

export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
}

/** Stores a message. Returns null when the site-wide hourly cap is reached. */
export async function saveMessage(m: NewMessage, meta: { ip: string; userAgent: string | null }): Promise<number | null> {
  const sql = db()
  const rows = await sql`
    INSERT INTO messages (kind, from_name, from_email, subject, body, source, user_agent, ip)
    SELECT ${m.kind}, ${m.fromName}, ${m.fromEmail}, ${m.subject}, ${m.body}, ${m.source}, ${meta.userAgent?.slice(0, 300) ?? null}, ${meta.ip}
    WHERE (SELECT count(*) FROM messages WHERE created_at > now() - interval '1 hour') < ${SITE_WIDE_PER_HOUR}
    RETURNING id`
  return rows.length ? Number(rows[0].id) : null
}

export async function listMessages(limit = 200): Promise<StoredMessage[]> {
  const rows = await db()`
    SELECT id, created_at, kind, from_name, from_email, subject, body, source, user_agent
    FROM messages ORDER BY created_at DESC LIMIT ${limit}`
  return rows.map((r) => ({
    id: Number(r.id),
    createdAt: new Date(r.created_at).toISOString(),
    kind: r.kind,
    fromName: r.from_name,
    fromEmail: r.from_email,
    subject: r.subject,
    body: r.body,
    source: r.source,
    userAgent: r.user_agent,
  }))
}

export async function deleteMessage(id: number): Promise<void> {
  await db()`DELETE FROM messages WHERE id = ${id}`
}

function digest(value: string) {
  return createHash("sha256").update(value).digest()
}

/** Constant-time check of a presented secret against INBOX_TOKEN. False when no token is configured. */
export function isOwnerToken(presented: string | null | undefined): boolean {
  const expected = process.env.INBOX_TOKEN
  if (!expected || !presented) return false
  return timingSafeEqual(digest(presented), digest(expected))
}

/** The inbox session cookie holds a hash of the token, never the token itself. */
export const SESSION_COOKIE = "inbox_session"

export function sessionValue(): string | null {
  const token = process.env.INBOX_TOKEN
  return token ? createHash("sha256").update(`inbox:${token}`).digest("hex") : null
}

export function isOwnerSession(cookie: string | undefined): boolean {
  const expected = sessionValue()
  if (!expected || !cookie || cookie.length !== expected.length) return false
  return timingSafeEqual(Buffer.from(cookie), Buffer.from(expected))
}
