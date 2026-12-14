import type { ReactNode } from "react"
import { Axis } from "./axis"

type Props = {
  /** Id of the heading, for aria-labelledby on the section. Also seeds the tiles, so each run is cut differently. */
  id: string
  /** Words only: the heading is set in Cinzel. */
  children: ReactNode
  /** Tiles in the run above the heading: 3 by default, 7 where a page turns to a new part. 0 leaves the axis out. */
  tiles?: number
  as?: "h2" | "h3"
}

/** A run of the axis, then a small letterspaced heading centred on it. */
export function SectionHead({ id, children, tiles = 3, as: Tag = "h2" }: Props) {
  return (
    <>
      {tiles > 0 && <Axis tiles={tiles} seed={id} />}
      <Tag id={id} className="section-head">{children}</Tag>
    </>
  )
}
