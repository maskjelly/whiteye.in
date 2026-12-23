import { fresh, SHOWN, TURN_MS, type Meeting, type State } from "./minute"

// Draws the minute as an SVG. It is drawn once per request, and every moving part is given a
// phase taken from the server's clock, so the picture keeps true time after it has loaded:
// the dot is at the real second, the digits tick, and a hold ends on the image at the moment
// it ends on the server. No script; GitHub would not run one.

export type Theme = "dark" | "light"
export type Layout = "wide" | "narrow"

// A picture usually reaches the reader about this long after it was drawn.
const LAG_MS = 300

const INK = {
  dark: { fg: "#f0f6fc", muted: "#9198a1", line: "#3d444d", accent: "#4493f8" },
  light: { fg: "#1f2328", muted: "#59636e", line: "#d1d9e0", accent: "#0969da" },
}

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif"
const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace"

type Box = {
  w: number; h: number
  cx: number; cy: number; r: number // the ring
  time: number // size of the digits
  x: number; anchor: "start" | "middle" // text column
  stateY: number; stateSize: number
  hintY: number; hintSize: number
  rowX: number; rowY: number; rowR: number; rowStep: number
  capY: number; small: number // caption, and the line under the digits
}

const BOX: Record<Layout, Box> = {
  wide: {
    w: 846, h: 236, cx: 110, cy: 118, r: 104, time: 25,
    x: 270, anchor: "start", stateY: 58, stateSize: 20, hintY: 86, hintSize: 15,
    rowX: 284, rowY: 150, rowR: 14, rowStep: 46, capY: 204, small: 13,
  },
  narrow: {
    w: 300, h: 352, cx: 150, cy: 90, r: 84, time: 21,
    x: 150, anchor: "middle", stateY: 214, stateSize: 17, hintY: 239, hintSize: 13.5,
    rowX: 15, rowY: 298, rowR: 9, rowStep: 24.55, capY: 330, small: 13,
  },
}

const n = (v: number) => String(Math.round(v * 100) / 100)
const pad = (v: number) => String(v).padStart(2, "0")
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

const clock = (ms: number, seconds = true) => {
  const d = new Date(ms)
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}${seconds ? `:${pad(d.getUTCSeconds())}` : ""} UTC`
}
const day = (ms: number, now: number) => {
  const d = new Date(ms)
  const year = d.getUTCFullYear() === new Date(now).getUTCFullYear() ? "" : ` ${d.getUTCFullYear()}`
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${year}`
}
const apart = (m: Meeting) => {
  const s = Math.max(1, Math.round((m.b - m.a) / 1000))
  return s === 1 ? "1 second" : `${s} seconds`
}
const times = (count: number) => (count === 1 ? "once" : count === 2 ? "twice" : `${count} times`)
const ordinal = (v: number) => `${v}${v % 100 >= 11 && v % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][v % 10] ?? "th")}`

/** Degrees clockwise from the top of the ring for a moment in time. */
const angle = (ms: number) => ((((ms % TURN_MS) + TURN_MS) % TURN_MS) / TURN_MS) * 360
const point = (cx: number, cy: number, r: number, deg: number) => {
  const rad = (deg * Math.PI) / 180
  return `${n(cx + r * Math.sin(rad))} ${n(cy - r * Math.cos(rad))}`
}
const arc = (cx: number, cy: number, r: number, from: number, sweep: number) => {
  const span = Math.min(Math.max(sweep, 5), 359.9)
  return `M${point(cx, cy, r, from)}A${r} ${r} 0 ${span > 180 ? 1 : 0} 1 ${point(cx, cy, r, from + span)}`
}
const span = (m: Meeting) => ((m.b - m.a) / TURN_MS) * 360

/** One position of the clock: every value it can take, each shown only during its own slot. */
function reel(values: string[], slot: number, phase: number, xs: number[], y: number, kind: string) {
  const cycle = values.length * slot
  const current = Math.floor(phase / slot) % values.length
  return values
    .map((value, i) => {
      const delay = ((((i * slot - phase) % cycle) + cycle) % cycle) - cycle
      return `<text class="t ${kind}${i === current ? " on" : ""}" x="${xs.map(n).join(" ")}" y="${n(y)}" style="animation-delay:${n(delay)}s">${value}</text>`
    })
    .join("")
}

function digits(at: number, b: Box) {
  const sod = (at % 86_400_000) / 1000
  const cell = b.time * 0.62
  const x = (i: number) => b.cx + (i - 3.5) * cell
  const y = b.cy + b.time * 0.2
  const ten = Array.from({ length: 10 }, (_, i) => String(i))
  const six = ten.slice(0, 6)
  const colon = (i: number) => `<text class="t on" x="${n(x(i))}" y="${n(y - b.time * 0.06)}">:</text>`
  return [
    reel(Array.from({ length: 24 }, (_, i) => pad(i)), 3600, sod, [x(0), x(1)], y, "h"),
    colon(2),
    reel(six, 600, sod % 3600, [x(3)], y, "six m"),
    reel(ten, 60, sod % 600, [x(4)], y, "ten m"),
    colon(5),
    reel(six, 10, sod % 60, [x(6)], y, "six s"),
    reel(ten, 1, sod % 10, [x(7)], y, "ten u"),
  ].join("")
}

function lines(text: string[], b: Box, y: number, size: number, cls: string, extra = "") {
  return text
    .map((line, i) => `<text class="${cls}" x="${b.x}" y="${n(y + i * size * 1.45)}" font-size="${size}" text-anchor="${b.anchor}"${extra}>${line}</text>`)
    .join("")
}

export function render(state: State, theme: Theme = "dark", layout: Layout = "wide"): string {
  const ink = INK[theme]
  const b = BOX[layout]
  const wide = layout === "wide"
  const at = state.now + LAG_MS
  const { hold } = state
  const met = fresh(state)
  const left = hold ? Math.max(0, (hold.at + TURN_MS - at) / 1000) : 0

  // The ring: a hairline, sixty ticks, and a dot at the real second.
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const long = i % 5 === 0
    return `M${point(b.cx, b.cy, b.r - (long ? 12 : 8), i * 6)}L${point(b.cx, b.cy, b.r - 5, i * 6)}`
  }).join("")
  const now = angle(at)
  const dot = `<g transform="translate(${b.cx} ${b.cy})"><g class="turn" transform="rotate(${n(now)})" style="animation-delay:${n(-(now / 360) * 60)}s"><circle cy="${-b.r}" r="4.5" fill="${ink.fg}"/></g></g>`

  // A hold: an arc that starts where the first person pressed and follows the dot for one turn.
  let held = ""
  if (hold) {
    const from = angle(hold.at)
    const round = 2 * Math.PI * b.r
    const circle = `M${point(b.cx, b.cy, b.r, from)}A${b.r} ${b.r} 0 1 1 ${point(b.cx, b.cy, b.r, from + 180)}A${b.r} ${b.r} 0 1 1 ${point(b.cx, b.cy, b.r, from)}`
    held = `<g class="live" style="animation-delay:${n(left)}s"><path class="grow" d="${circle}" fill="none" stroke="${ink.accent}" stroke-width="3" stroke-dasharray="${n(round)} ${n(round)}" stroke-dashoffset="${n(round * (left / 60))}" style="animation-duration:${n(left)}s"/><circle cx="${point(b.cx, b.cy, b.r, from).split(" ")[0]}" cy="${point(b.cx, b.cy, b.r, from).split(" ")[1]}" r="4.5" fill="${ink.accent}"/></g>`
  }
  const joined = met
    ? `<path d="${arc(b.cx, b.cy, b.r, angle(met.a), span(met))}" fill="none" stroke="${ink.fg}" stroke-width="3"/>` +
      [angle(met.a), angle(met.a) + Math.max(span(met), 5)].map((deg) => `<circle cx="${point(b.cx, b.cy, b.r, deg).split(" ")[0]}" cy="${point(b.cx, b.cy, b.r, deg).split(" ")[1]}" r="4.5" fill="${ink.fg}"/>`).join("")
    : ""

  // Under the digits: the zone, or the seconds left while someone holds.
  const underY = b.cy + b.time * 0.2 + 23
  let under = `<text class="p muted${hold ? " rest" : ""}" x="${b.cx}" y="${n(underY)}" font-size="${b.small}" text-anchor="middle"${hold ? ` style="animation-delay:${n(left)}s"` : ""}>UTC</text>`
  if (hold) {
    const first = Math.ceil(left)
    const count = Array.from({ length: first }, (_, i) => {
      const value = first - i
      return `<text class="c${i === 0 ? " on" : ""}" x="${n(b.cx - 11)}" y="${n(underY)}" style="animation-delay:${n(left - value)}s">${value}</text>`
    }).join("")
    under += `<g class="live" style="animation-delay:${n(left)}s">${count}<text class="p" x="${n(b.cx - 6)}" y="${n(underY)}" font-size="${b.small}" style="fill:${ink.accent}">s left</text></g>`
  }

  // The words.
  const say = (state: string, hint: string[]) => lines([state], b, b.stateY, b.stateSize, "p head") + lines(hint, b, b.hintY, b.hintSize, "p muted")
  const quietWords = say("Nobody is holding it.", wide ? ["Press the ring. It waits one turn for a second person."] : ["Press the ring. It waits one turn", "for a second person."])
  let words = quietWords
  if (hold) {
    const holding = say("Someone is holding it.", wide ? ["Press before the ring closes and the two of you leave a mark."] : ["Press before the ring closes", "and the two of you leave a mark."])
    const over = say("That turn is over.", ["Reload to see whether someone came."])
    words = `<g class="live" style="animation-delay:${n(left)}s">${holding}</g><g class="rest" style="animation-delay:${n(left)}s">${over}</g>`
  } else if (met) {
    const nth = state.count ? ` The ${ordinal(state.count)} time.` : ""
    words = say("Two people just met here.", wide ? [`${apart(met)} apart, at ${clock(met.b)}.${nth}`] : [`${apart(met)} apart, at ${clock(met.b)}.`])
  }

  // The row: one small ring for each of the last meetings, drawn as it stood on the big one.
  const row = Array.from({ length: SHOWN }, (_, i) => {
    const x = b.rowX + i * b.rowStep
    const m = state.meetings[i]
    const ring = `<circle cx="${n(x)}" cy="${b.rowY}" r="${b.rowR}" fill="none" stroke="${ink.line}"${m ? "" : ' opacity=".6"'}/>`
    return m ? `${ring}<path d="${arc(x, b.rowY, b.rowR, angle(m.a), span(m))}" fill="none" stroke="${ink.fg}" stroke-width="${wide ? 2.5 : 2}" stroke-linecap="round"/>` : ring
  }).join("")

  const last = state.meetings[0]
  let caption: string[] = []
  if (state.count === 0) caption = ["No two people have met here yet."]
  else if (state.count && last) {
    const when = `${day(last.b, state.now)} at ${clock(last.b, false)}`
    caption = state.count === 1 ? [`It has happened once, on ${when}.`] : wide ? [`It has happened ${times(state.count)}. The last was on ${when}.`] : [`It has happened ${times(state.count)}.`, `The last was on ${when}.`]
  }
  const captionX = wide ? b.rowX - b.rowR : b.x

  const title = hold ? "Someone is holding the minute." : met ? "Two people just met here." : "Nobody is holding the minute."

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${b.w}" height="${b.h}" viewBox="0 0 ${b.w} ${b.h}" role="img" aria-label="${title}"><title>${title}</title><style>
.p{font-family:${SANS};fill:${ink.fg}}.muted{fill:${ink.muted}}.head{font-weight:600}
.t{font-family:${MONO};font-size:${b.time}px;fill:${ink.fg};text-anchor:middle;opacity:0;font-variant-numeric:tabular-nums}
.t.on{opacity:1}
.h{animation:k24 86400s step-end infinite}.six.m{animation:k6 3600s step-end infinite}.ten.m{animation:k10 600s step-end infinite}.six.s{animation:k6 60s step-end infinite}.ten.u{animation:k10 10s step-end infinite}
.c{font-family:${MONO};font-size:${b.small}px;fill:${ink.accent};text-anchor:end;opacity:0;animation:k1 1s step-end 1 forwards}
.turn{animation:turn 60s linear infinite}
.grow{animation:grow linear forwards}
.live{animation:out .5s ease forwards}.rest{opacity:0;animation:in .5s ease forwards}
@keyframes k24{0%{opacity:1}4.16667%,100%{opacity:0}}@keyframes k10{0%{opacity:1}10%,100%{opacity:0}}@keyframes k6{0%{opacity:1}16.66667%,100%{opacity:0}}@keyframes k1{0%{opacity:1}100%{opacity:0}}
@keyframes turn{from{transform:rotate(0)}to{transform:rotate(360deg)}}@keyframes grow{to{stroke-dashoffset:0}}@keyframes out{to{opacity:0}}@keyframes in{to{opacity:1}}
@media (prefers-reduced-motion:reduce){.t,.c,.turn,.grow,.live,.rest{animation:none}.c.on{opacity:1}}
</style><circle cx="${b.cx}" cy="${b.cy}" r="${b.r}" fill="none" stroke="${ink.line}"/><path d="${ticks}" stroke="${ink.line}"/>${joined}${held}${dot}${digits(at, b)}${under}${words}${row}${lines(caption, { ...b, x: captionX }, b.capY, b.small, "p muted")}</svg>`
}
