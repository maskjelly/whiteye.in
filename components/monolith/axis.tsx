import { hash, lit, seeded, tessera } from "./tessera"

const PITCH = 8

/** A vertical run of silver tesserae, one tile wide, centred on the axis. The only section divider.
    Each tile is drawn twice: the whole tile, then its lit face over it. */
export function Axis({ tiles = 7, seed = "axis" }: { tiles?: number; seed?: string }) {
  const rand = seeded(hash(seed) + tiles)
  const run = Array.from({ length: tiles }, (_, i) => ({
    d: tessera(rand, 0, i * PITCH, PITCH, 1.5, 0.42),
    tone: ["", "", "", "b", "c"][Math.floor(rand() * 5)],
  }))
  return (
    <svg className="axis" viewBox={`0 0 ${PITCH} ${PITCH * tiles}`} width={10} height={10 * tiles} aria-hidden="true" focusable="false">
      {run.map(({ d, tone }, i) => (
        <g key={i} className={tone || undefined}>
          <path d={d} />
          <path d={lit(d)} className="lit" />
        </g>
      ))}
    </svg>
  )
}
