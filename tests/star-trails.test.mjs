import { test } from "bun:test"
import assert from "node:assert/strict"
import { choices, dailySky, hint, puzzleDay, remaining, skies } from "../lib/star-trails.ts"

for (const sky of skies) {
  test(`Star Trails hints finish ${sky.name} without repeating a line`, () => {
    const path = []
    for (let step = 0; step <= sky.lines.length; step++) {
      const next = hint(sky, path)
      assert.ok(choices(sky, path).includes(next))
      path.push(next)
      assert.equal(remaining(sky, path).length, sky.lines.length - step)
    }
    assert.deepEqual(choices(sky, path), [])
    assert.equal(hint(sky, path), undefined)
  })
}

test("Star Trails rejects a retrace in either direction and allows undo", () => {
  const sky = skies[0]
  assert.deepEqual(choices(sky, [1, 0]), [5])
  assert.deepEqual(choices(sky, [0, 1]), [2, 6])
  assert.ok(choices(sky, [1]).includes(0))
})

test("Star Trails spots an impossible start even when moves are available", () => {
  assert.ok(choices(skies[0], [0]).length)
  assert.equal(hint(skies[0], [0]), undefined)
})

test("the daily board rolls over at midnight in Assam", () => {
  const midnight = Date.parse("2026-12-12T00:00:00+05:30")
  const today = puzzleDay(midnight)
  assert.equal(puzzleDay(midnight - 1), today - 1)
  assert.equal(puzzleDay(midnight + 86_399_999), today)
  assert.equal(dailySky(today).name, "Daily · Dec 12")
  assert.deepEqual(dailySky(today), dailySky(puzzleDay(midnight + 12 * 3_600_000)))
})

test("a year of daily boards stays playable with distinct touch targets and working hints", () => {
  const start = puzzleDay(Date.parse("2026-01-01T00:00:00+05:30"))
  const boards = new Set()
  for (let day = start; day < start + 365; day++) {
    const sky = dailySky(day)
    boards.add(JSON.stringify(sky.stars))
    for (const [i, [x, y]] of sky.stars.entries()) {
      assert.ok(x >= 26 && x <= 294 && y >= 26 && y <= 198)
      for (const [u, v] of sky.stars.slice(i + 1)) {
        assert.ok(Math.max(Math.abs(u - x), Math.abs(v - y)) > 52)
      }
    }
    const path = []
    for (const star of sky.solution) {
      assert.ok(choices(sky, path).includes(star))
      path.push(star)
    }
    assert.deepEqual(remaining(sky, path), [])
    const guided = []
    for (let step = 0; step <= sky.lines.length; step++) {
      const next = hint(sky, guided)
      assert.ok(choices(sky, guided).includes(next))
      guided.push(next)
    }
    assert.deepEqual(remaining(sky, guided), [])
  }
  assert.equal(boards.size, 365)
})
