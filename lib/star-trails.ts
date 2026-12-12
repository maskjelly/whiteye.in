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
