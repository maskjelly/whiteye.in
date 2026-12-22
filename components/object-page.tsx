/* eslint-disable @next/next/no-img-element */
import Link from "next/link"
import type { Layout } from "@/lib/objects"

/** A page built around one rendered object. The layout decides where the object sits. */
export function ObjectPage({ object, layout, tint, parent, name, title, byline, children }: {
  object: string
  layout: Layout
  tint?: string
  parent: [href: string, label: string]
  name: string
  title: string
  byline?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <article className="object-page walkthrough" data-layout={layout} style={tint ? { "--tint": tint } as React.CSSProperties : undefined}>
      <div className="object">
        <img src={`/objects/${object}.webp`} alt="" width={1200} height={1500} fetchPriority="high" />
      </div>
      <div className="object-text">
        <header>
          <p className="trail"><Link href={parent[0]}>{parent[1]}</Link> / {name}</p>
          <h1 className="page-title">{title}</h1>
          {byline && <p className="byline">{byline}</p>}
        </header>
        {children}
      </div>
    </article>
  )
}
