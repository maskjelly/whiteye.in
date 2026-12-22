/* eslint-disable @next/next/no-img-element */
import Link from "next/link"
import type { Layout } from "@/lib/objects"

/** A page built around one image: a rendered object, or a screenshot in the "site" layout. */
export function ObjectPage({ image, layout, tint, parent, name, title, byline, children }: {
  image: string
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
        <img src={`${image}.webp`} alt="" fetchPriority="high" />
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
