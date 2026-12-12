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

      // XP and headings rendered by nested components may need a client fallback.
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

    // scroll-spy
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) {
          setActiveId(visible[0].target.id)
        }
      },
      {
        rootMargin: "-80px 0px -70% 0px",
        threshold: 0,
      }
    )

    headings.forEach((h) => observer.observe(h))
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [initial])

  if (items.length === 0) return null

  return (
    <nav className="toc" aria-label="Contents">
      <div>
        <p className="toc-title">Contents</p>
        <ul>
          {items.map((item) => (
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
        </ul>
      </div>
    </nav>
  )
}
