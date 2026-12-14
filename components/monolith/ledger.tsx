import Link from "next/link"
import type { ReactNode } from "react"

/** Internal paths go through next/link; everything else is a plain anchor. */
export function Anchor({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return href.startsWith("/")
    ? <Link href={href} className={className}>{children}</Link>
    : <a href={href} className={className}>{children}</a>
}

/** Rows parted by a hairline joint. */
export function Ledger({ children }: { children: ReactNode }) {
  return <ul className="ledger">{children}</ul>
}

type RowProps = {
  name: ReactNode
  href?: string
  /** One line about the entry. May contain links. */
  note: ReactNode
  /** A line of data under the note: dates, stack, counts. */
  data?: ReactNode
  id?: string
}

/** Name on the left, note and data on the right; stacked on phones. */
export function LedgerRow({ name, href, note, data, id }: RowProps) {
  return (
    <li id={id} className="pair">
      {href ? <Anchor href={href} className="name">{name}</Anchor> : <span className="name">{name}</span>}
      <span className="note">{note}{data && <small>{data}</small>}</span>
    </li>
  )
}

export type NumberedItem = { key: string; body: ReactNode; from?: ReactNode }

/** Numbered statements with the numerals hung in the margin. "theses" is set larger; "questions" carries a source line. */
export function Numbered({ items, kind }: { items: NumberedItem[]; kind: "theses" | "questions" }) {
  return (
    <ol className={`${kind} numbered`}>
      {items.map(({ key, body, from }, i) => (
        <li key={key}>
          <span className="num" aria-hidden="true">{i + 1}</span>
          <span>{body}{from && <small>{from}</small>}</span>
        </li>
      ))}
    </ol>
  )
}
