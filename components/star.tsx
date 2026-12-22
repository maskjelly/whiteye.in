"use client"
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react"
import type { Preview } from "@/lib/objects"
import { linkKey } from "./link-previews"

/** The homepage star. Pointing at a link replaces it with that link's own object. */
export function Star({ previews, children }: { previews: Record<string, Preview>; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const [preview, setPreview] = useState<Preview | null>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const letter = root.current?.parentElement?.querySelector(".letter")
    if (!letter || !matchMedia("(hover: hover) and (pointer: fine) and (min-width: 821px)").matches) return
    let timer = 0
    const change = (event: Event) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]")
      const key = link && linkKey(link)
      const next = key ? previews[key] ?? previews[key + "/"] : undefined
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (next) setPreview(next)
        setShown(Boolean(next))
      }, next ? 60 : 180)
    }
    const leave = () => { clearTimeout(timer); timer = window.setTimeout(() => setShown(false), 180) }
    // The small copies load once the pointer reaches the text, so the first hover isn't blank.
    const warm = () => Object.values(previews).forEach(({ object }) => { if (object) new Image().src = `/objects/${object}.jpg` })
    letter.addEventListener("pointerenter", warm, { once: true })
    letter.addEventListener("pointerover", change)
    letter.addEventListener("focusin", change)
    letter.addEventListener("pointerleave", leave)
    letter.addEventListener("focusout", leave)
    return () => {
      clearTimeout(timer)
      letter.removeEventListener("pointerenter", warm)
      letter.removeEventListener("pointerover", change)
      letter.removeEventListener("focusin", change)
      letter.removeEventListener("pointerleave", leave)
      letter.removeEventListener("focusout", leave)
    }
  }, [previews])

  const object = shown ? preview?.object : undefined
  return (
    <div className="star" ref={root} data-object={object ? "" : undefined}>
      <div className="star-image">{children}</div>
      {preview?.object && (
        <div key={preview.object} className="star-object" data-shown={object ? "" : undefined} aria-hidden="true"
          style={{ backgroundImage: `url(/objects/${preview.object}.webp), url(/objects/${preview.object}.jpg)` }} />
      )}
      {preview && (
        <p className="star-caption" data-shown={shown ? "" : undefined} aria-hidden="true"><b>{preview.title}</b>{preview.text}</p>
      )}
    </div>
  )
}
