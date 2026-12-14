import { Fragment } from "react"

type Props = {
  /** Words only. Cinzel's 1 is a Roman I, so an inscription never holds a numeral. */
  children: string
  as?: "h1" | "h2" | "p"
  /** "slab" is the one enormous line of a page; "title" is a page heading. */
  size?: "slab" | "title"

  id?: string
}

/** A heading cut in Roman capitals. A closing full stop is set as one tessera; the character stays in the text. */
export function Inscription({ children, as: Tag = "h1", size = "title", id }: Props) {
  const text = children.trim()
  const closed = text.endsWith(".")
  const words = (closed ? text.slice(0, -1) : text).split(/\s+/)
  return (
    <Tag id={id} className={`inscription inscription-${size}`}>
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span>{word}{closed && i === words.length - 1 && <span className="stop">.</span>}</span>
        </Fragment>
      ))}
    </Tag>
  )
}
