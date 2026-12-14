"use client"

import { useEffect, useState } from "react"
import { headingId } from "@/app/(site)/blog/heading-id"

type TocItem = {
  id: string
  text: string
}

export function TableOfContents({ headings: initial }: { headings?: TocItem[] }) {
  const [items, setItems] = useState<TocItem[]>(initial ?? [])
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    const article = document.querySelector("article.prose-mono")
    if (!article) return

    const headings = Array.from(article.querySelectorAll("h2"))
    const toc: TocItem[] = []
    const used = new Set<string>()

    headings.forEach((h) => {
      const text = h.textContent?.trim() ?? ""
      if (!text) return
      const id = headingId(text, used, h.id)
      if (h.id !== id) h.id = id

      // Headings rendered by nested components may need a client fallback.
      if (!h.querySelector("a.anchor")) {
        const anchor = document.createElement("a")
        anchor.className = "anchor"
        anchor.href = `#${id}`
        anchor.setAttribute("aria-label", `Link to the section “${text}”`)
        h.appendChild(anchor)
      }

      toc.push({ id, text })
    })

    if (toc.length !== initial?.length) setItems(toc)

    // Native fragment navigation already handles server-rendered headings.
    let timer: number | undefined
    if (window.location.hash && !initial?.some(item => "#" + item.id === window.location.hash)) {
      const el = document.getElementById(window.location.hash.slice(1))
      if (el) {
        timer = window.setTimeout(() => el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 50)
      }
    }

    // Check the last heading above the reading line. This also catches a jump
    // that skips entirely over a heading.
    let frame = 0
    function update() {
      frame = 0
      const line = 100
      let current = null
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > line) break
        current = heading.id
      }
      setActiveId(current)
    }
    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll)
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
  }, [initial])

  if (items.length === 0) return null

  const list = (
    <ol>
      {items.map(item => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            className={activeId === item.id ? "active" : ""}
            aria-current={activeId === item.id ? "location" : undefined}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  )

  return (
    <nav className="toc" aria-label="Contents">
      {initial && (
        <details className="toc-inline">
          <summary>Contents</summary>
          {list}
        </details>
      )}
      <div className="toc-margin">
        <p className="toc-title">Contents</p>
        {list}
      </div>
    </nav>
  )
}
