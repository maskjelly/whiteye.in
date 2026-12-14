/** A small seeded generator, so server and client cut identical tiles and a mosaic never changes shape between renders. */
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    let t = (a += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hash(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

/**
 * One hand-cut tile as an SVG path: a quadrilateral inside the cell at (x, y).
 * Each corner is nudged by up to `jitter`, so joints wander and no two tiles match.
 */
export function tessera(rand: () => number, x: number, y: number, pitch: number, joint: number, jitter: number) {
  const a = joint / 2, b = pitch - joint / 2
  const nudge = () => (rand() * 2 - 1) * jitter
  const corner = (dx: number, dy: number) => `${+(x + dx + nudge()).toFixed(1)} ${+(y + dy + nudge()).toFixed(1)}`
  return `M${corner(a, a)}L${corner(b, a)}L${corner(b, b)}L${corner(a, b)}Z`
}

/** The upper-left half of a tile cut by `tessera`: the face that catches the light. */
export function lit(tile: string) {
  const [a, b, , d] = tile.slice(1, -1).split("L")
  return `M${a}L${b}L${d}Z`
}
