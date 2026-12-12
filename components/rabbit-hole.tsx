"use client"

import Link from "next/link"
import { useEffect, useState } from "react"

export function RabbitHole({ essays }: { essays: string[] }) {
  const [href, setHref] = useState("/blog")

  useEffect(() => {
    const pick = () => {
      const slug = essays[Math.floor(Math.random() * essays.length)]
      if (slug) setHref("/blog/" + slug)
    }
    pick()
    window.addEventListener("pageshow", pick)
    return () => window.removeEventListener("pageshow", pick)
  }, [essays])

  return (
    <Link
      href={href}
      prefetch={false}
      className="orbit"
      title={href === "/blog" ? "Read my essays" : "Enter the singularity · random essay"}
      aria-label={href === "/blog" ? "Read my essays" : "Read a random essay"}
    >
      <span className="ink" aria-hidden="true" />
      <svg className="starlight" viewBox="0 0 900 300" aria-hidden="true" fill="currentColor">
        <path d="m0-11 2 9 8 2-8 2-2 9-2-9-8-2 8-2Z" transform="translate(236 68)" />
        <path d="m0-11 2 9 8 2-8 2-2 9-2-9-8-2 8-2Z" transform="translate(717 118)" />
        <path d="m0-11 2 9 8 2-8 2-2 9-2-9-8-2 8-2Z" transform="translate(362 263)" />
      </svg>
      <span className="marginalia" aria-hidden="true">
        <svg viewBox="0 0 85 60" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.65">
          <path d="M81 54C60 58 22 52 8 6M5 23 8 5l17 9"/>
        </svg>
        me.
      </span>
    </Link>
  )
}
