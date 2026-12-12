type Point = [number, number]
type Edge = [number, number]
type Sky = { name: string; stars: Point[]; lines: Edge[] }

// Positions are in the same 320 × 224 coordinate system as the star map.
export const skies: Sky[] = [
  {
    name: "Coffee break",
    stars: [[67,60],[194,60],[194,135],[161,173],[100,173],[67,135],[251,60],[251,112]],
    lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,6],[6,7],[7,2]],
  },
  {
    name: "Home",
    stars: [[82,186],[82,90],[160,32],[238,90],[238,186]],
    lines: [[0,1],[1,2],[2,3],[3,4],[4,0],[1,3],[1,4],[0,3]],
  },
  {
    name: "Night watch",
    stars: [[55,113],[62,32],[119,73],[201,73],[258,32],[265,113],[227,161],[160,192],[93,161],[160,131]],
    lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,0],[0,2],[2,9],[9,3],[3,5]],
  },
]

// A new board at midnight on the same Assam clock shown on the keypad.
export function puzzleDay(now = Date.now()) {
  return Math.floor((now + 330 * 60_000) / 86_400_000)
}

export function dailySky(day: number) {
  let seed = day
  function pick(count: number) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor(seed / 2 ** 32 * count)
  }

  // Draw a single trail first, then turn it into the puzzle. Adjacent cells
  // can connect diagonally on just one colour of the checkerboard to avoid
  // crossings. The perimeter is a guaranteed fallback for short walks.
  const cells = Array.from({ length: 12 }, (_, i) => i)
  const col = (i: number) => i % 4
  const row = (i: number) => Math.floor(i / 4)
  let trail = [0, 1, 2, 3, 7, 11, 10, 9, 8, 4, 0]
  for (let attempt = 0; attempt < 16 && trail.length < 14; attempt++) {
    const walk = [pick(12)]
    while (walk.length < 14) {
      const a = walk[walk.length - 1]
      const options = cells.filter(b => {
        const dx = Math.abs(col(a) - col(b))
        const dy = Math.abs(row(a) - row(b))
        if (Math.max(dx, dy) !== 1 || (dx && dy && (col(a) + row(a) + day) % 2)) return false
        return !walk.some((v, i) => (v === a && walk[i + 1] === b) || (v === b && walk[i + 1] === a))
      })
      if (!options.length) break
      walk.push(options[pick(options.length)])
    }
    if (walk.length > trail.length) trail = walk
  }

  const used = cells.filter(i => trail.includes(i))
  const stars = used.map<Point>(i => [38 + 76 * col(i) + pick(17), 32 + 72 * row(i) + pick(17)])
  const solution = trail.map(i => used.indexOf(i))
  const lines = solution.slice(1).map<Edge>((b, i) => [solution[i], b])
  const date = new Date(day * 86_400_000).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" })
  return { name: `Daily · ${date}`, stars, lines, solution }
}

export function remaining(sky: Sky, path: number[]) {
  return sky.lines.filter(([a, b]) => !path.some((star, i) =>
    (star === a && path[i + 1] === b) || (star === b && path[i + 1] === a)
  ))
}

export function choices(sky: Sky, path: number[]) {
  if (!path.length) return sky.stars.map((_, i) => i)
  const last = path[path.length - 1]
  return remaining(sky, path).flatMap(([a, b]) => a === last ? [b] : b === last ? [a] : [])
}

// Only suggest steps that can finish the drawing. The largest puzzle has 13 lines.
export function hint(sky: Sky, path: number[]): number | undefined {
  return choices(sky, path).find(next => path.length === sky.lines.length || hint(sky, [...path, next]) !== undefined)
}
