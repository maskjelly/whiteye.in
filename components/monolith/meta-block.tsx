import type { ReactNode } from "react"

const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })

type Props = {
  /** ISO date of the last revision. */
  revised?: string
  status?: string
  confidence?: string
  /** Further rows, after the three above. */
  rows?: [label: string, value: ReactNode][]
}

/** A page's own metadata, in two columns that meet on the axis. */
export function MetaBlock({ revised, status, confidence, rows = [] }: Props) {
  const all: [string, ReactNode][] = [
    ...(revised ? [["Revised", <time key="revised" dateTime={revised}>{day(revised)}</time>] as [string, ReactNode]] : []),
    ...(status ? [["Status", status] as [string, ReactNode]] : []),
    ...(confidence ? [["Confidence", confidence] as [string, ReactNode]] : []),
    ...rows,
  ]
  return (
    <dl className="meta-block">
      {all.map(([label, value]) => (
        <div key={label} style={{ display: "contents" }}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  )
}
