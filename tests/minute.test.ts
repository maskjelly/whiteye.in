import { expect, test } from "bun:test"
import { allowed, fresh, isPerson, press, read, TURN_MS } from "../lib/minute"
import { memory } from "../lib/minute-store"
import { render } from "../lib/minute-svg"

const T0 = Date.UTC(2026, 11, 23, 14, 3, 14)
const setup = () => {
  let now = T0
  const store = memory(() => now)
  return { store, at: (ms: number) => (now = T0 + ms) }
}

test("a press holds the ring for one turn, then it is quiet again", async () => {
  const { store, at } = setup()
  expect((await press(store, null, T0)).outcome).toBe("held")
  expect((await read(store, at(59_000))).hold).toEqual({ at: T0 })
  expect((await read(store, at(TURN_MS + 1))).hold).toBeNull()
  expect((await read(store, T0 + TURN_MS + 1)).count).toBe(0)
})

test("the same browser cannot meet itself", async () => {
  const { store, at } = setup()
  const first = await press(store, null, T0)
  expect((await press(store, first.token!, at(5_000))).outcome).toBe("same")
  expect((await read(store, at(6_000))).hold).toEqual({ at: T0 })
})

test("a second browser inside the turn leaves one mark with both moments", async () => {
  const { store, at } = setup()
  await press(store, null, T0)
  expect((await press(store, null, at(27_000))).outcome).toBe("met")
  const state = await read(store, at(28_000))
  expect(state.hold).toBeNull()
  expect(state.count).toBe(1)
  expect(state.meetings).toEqual([{ a: T0, b: T0 + 27_000 }])
  expect(fresh(state)).toEqual({ a: T0, b: T0 + 27_000 })
  expect(fresh({ ...state, now: T0 + 11 * 60_000 })).toBeNull()
})

test("a press after the turn has ended opens a new turn, not a mark", async () => {
  const { store, at } = setup()
  await press(store, null, T0)
  expect((await press(store, null, at(TURN_MS + 5))).outcome).toBe("held")
  expect((await read(store, at(TURN_MS + 10))).count).toBe(0)
})

test("three people pressing at once make exactly one mark", async () => {
  const { store, at } = setup()
  await press(store, null, T0)
  at(10_000)
  const outcomes = (await Promise.all([press(store, null, T0 + 10_000), press(store, null, T0 + 10_000)])).map((r) => r.outcome)
  expect(outcomes.sort()).toEqual(["held", "met"])
  expect((await read(store, T0 + 10_001)).count).toBe(1)
})

test("presses are limited per address, and the limit forgets", async () => {
  const { store, at } = setup()
  const tries = []
  for (let i = 0; i < 6; i++) tries.push(await allowed(store, "203.0.113.7", "secret", T0))
  expect(tries).toEqual([true, true, true, true, false, false])
  expect(await allowed(store, "203.0.113.8", "secret", T0)).toBe(true)
  expect(await allowed(store, "203.0.113.7", "secret", at(61_000))).toBe(true)
})

test("only a person following a link counts", () => {
  const chrome = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36"
  const click = { "user-agent": chrome, "sec-fetch-mode": "navigate", "sec-fetch-dest": "document", "sec-fetch-user": "?1" }
  expect(isPerson(new Headers(click))).toBe(true)
  expect(isPerson(new Headers({ "user-agent": chrome }))).toBe(true) // an old browser
  expect(isPerson(new Headers({ ...click, "sec-fetch-user": "" }))).toBe(false) // a script or redirect, not a click
  expect(isPerson(new Headers({ "user-agent": chrome, "sec-fetch-mode": "no-cors", "sec-fetch-dest": "image" }))).toBe(false)
  expect(isPerson(new Headers({ ...click, "sec-purpose": "prefetch" }))).toBe(false)
  expect(isPerson(new Headers({ "user-agent": "github-camo (4b6d0a7a)" }))).toBe(false)
  expect(isPerson(new Headers({ "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1)" }))).toBe(false)
  expect(isPerson(new Headers({}))).toBe(false)
})

test("a store that is down gives the quiet ring, not an error", async () => {
  const state = await read(async () => { throw new Error("down") }, T0)
  expect(state).toEqual({ now: T0, hold: null, meetings: [], count: null })
  const svg = render(state, "dark", "wide")
  expect(svg).toContain("Nobody is holding it.")
  expect(svg).not.toContain("undefined")
  expect(svg).not.toContain("NaN")
})

test("the picture carries the server's time and the hold's remaining time", async () => {
  const { store } = setup()
  await press(store, null, T0)
  const svg = render(await read(store, T0 + 19_000), "light", "narrow")
  expect(svg).toContain("Someone is holding it.")
  expect(svg).toContain("That turn is over.")
  expect(svg).toMatch(/class="c on"[^>]*>41</) // 60 - 19 - the 0.3 s it takes to arrive, rounded up
  expect(svg).not.toMatch(/<script|href=|url\(/)
})
