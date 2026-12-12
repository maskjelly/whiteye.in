import { test } from "bun:test"
import assert from "node:assert/strict"
import { choices, hint, remaining, skies } from "../lib/star-trails.ts"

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
