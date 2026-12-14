import type { ReactNode } from "react"

type Props = {
  /** Lines after "Set in Cinzel and Newsreader." */
  children?: ReactNode
  /** Sets a "Cite as" line: Singh, A. (year). Title. whiteye.in/path */
  cite?: { title: string; year: number | string; path?: string }
}

/** The closing note of a page: how it was made and how to cite it. */
export function Colophon({ children, cite }: Props) {
  return (
    <p className="colophon">
      Set in Cinzel and Newsreader.
      {children && <><br />{children}</>}
      {cite && <><br />Cite as: Singh, A. ({cite.year}). <em>{cite.title}</em> whiteye.in{cite.path ?? ""}</>}
    </p>
  )
}
