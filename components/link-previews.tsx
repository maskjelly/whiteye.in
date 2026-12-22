"use client"
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import type { Preview } from "@/lib/objects"

type Card = Preview & { left: number; top: number }
const WIDTH = 272
const GAP = 12

let loading: Promise<Record<string, Preview>> | undefined
const load = () => loading ??= fetch("/previews.json").then(r => r.json()).catch(() => { loading = undefined; return {} })

/** The link's key in previews.json, or null when it needs no preview. */
export function linkKey(link: HTMLAnchorElement) {
  const raw = link.getAttribute("href") ?? ""
  if (!raw || raw.startsWith("#")) return null
  if (raw.startsWith("mailto:")) return raw
  const url = new URL(link.href)
  if (url.origin !== location.origin) return url.href.replace(/\/$/, "") || url.href
  return url.pathname === location.pathname ? null : url.pathname
}

function fallback(key: string): Preview | null {
  if (!key.startsWith("http")) return null
  const url = new URL(key)
  return { title: url.hostname.replace(/^www\./, ""), text: decodeURIComponent(url.pathname).replace(/^\/|\/$/g, "").slice(0, 90) || "Opens another site." }
}

/** Shows a small card for the link under the pointer. The homepage uses its star instead. */
export function LinkPreviews() {
  const path = usePathname()
  const [card, setCard] = useState<Card | null>(null)

  useEffect(() => {
    setCard(null)
    if (path === "/" || !matchMedia("(hover: hover) and (pointer: fine)").matches) return
    let timer = 0
    let current: HTMLAnchorElement | null = null
    const hide = () => { clearTimeout(timer); current = null; setCard(null) }
    const show = (event: Event) => {
      const link = (event.target as Element).closest?.<HTMLAnchorElement>(".site-main a[href]") ?? null
      if (link === current) return
      hide()
      const key = link && linkKey(link)
      if (!link || !key) return
      if (event.type === "focusin" && !link.matches(":focus-visible")) return
      current = link
      const all = load()
      timer = window.setTimeout(async () => {
        const map = await all
        const preview = map[key] ?? map[key + "/"] ?? fallback(key)
        if (current !== link || !preview) return
        const box = link.getClientRects()[0]
        const height = preview.object ? 328 : 88
        setCard({
          ...preview,
          left: Math.max(GAP, Math.min(box.left, innerWidth - WIDTH - GAP)),
          top: box.bottom + GAP + height < innerHeight ? box.bottom + GAP : Math.max(GAP, box.top - GAP - height),
        })
      }, 140)
    }
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") hide() }
    document.addEventListener("pointerover", show)
    document.addEventListener("focusin", show)
    document.addEventListener("focusout", hide)
    document.addEventListener("keydown", key)
    addEventListener("scroll", hide, { passive: true })
    return () => {
      clearTimeout(timer)
      document.removeEventListener("pointerover", show)
      document.removeEventListener("focusin", show)
      document.removeEventListener("focusout", hide)
      document.removeEventListener("keydown", key)
      removeEventListener("scroll", hide)
    }
  }, [path])

  if (!card) return null
  return (
    <div className="link-card" aria-hidden="true" style={{ left: card.left, top: card.top, width: WIDTH }}>
      {card.object && <img src={`/objects/${card.object}.jpg`} alt="" width={640} height={800} />}
      <p><b>{card.title}</b><span>{card.text}</span></p>
    </div>
  )
}
