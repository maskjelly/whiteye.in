import type { Viewport } from "next"
import Link from "next/link"
import localFont from "next/font/local"
import { Inscription } from "@/components/monolith"
import { KeepTheme } from "@/components/theme"
import { hash, seeded, tessera } from "@/components/monolith/tessera"
import "./(site)/monolith.css"
import "./not-found.css"

// This page renders outside app/(site), so it loads the two faces itself.
const cinzel = localFont({ src: "./(site)/fonts/cinzel.woff2", weight: "400 900", variable: "--cinzel", fallback: ["Times New Roman", "serif"] })
const newsreader = localFont({ src: "./(site)/fonts/newsreader-normal.woff2", weight: "200 800", variable: "--newsreader", fallback: ["Georgia", "serif"] })

// The day stone, as in app/(site)/layout.tsx.
export const viewport: Viewport = { themeColor: "#f0f2f3" }

const COLS = 9, ROWS = 5, MISSING = 22
const rand = seeded(hash("nothing here"))
const tiles = Array.from({ length: COLS * ROWS }, (_, i) => ({
  d: tessera(rand, (i % COLS) * 10, Math.floor(i / COLS) * 10, 10, 1.7, .5),
  level: [1, 1, 1, 2, 2, 3][Math.floor(rand() * 6)],
})).filter((_, i) => i !== MISSING)

export default function NotFound() {
  return (
    <div className={`site-shell ${cinzel.variable} ${newsreader.variable}`}>
      <KeepTheme />
      <main className="site-main lost">
        <svg className="lost-mosaic" viewBox={`0 0 ${COLS * 10} ${ROWS * 10}`} aria-hidden="true" focusable="false">
          {tiles.map(({ d, level }, i) => <path key={i} d={d} data-level={level} />)}
        </svg>
        <Inscription>Nothing here.</Inscription>
        <div>
          <p className="data">Error 404 · Page not found</p>
          <p>The page may have moved. Try one of these links.</p>
        </div>
        <p className="onward">
          <Link href="/">Home</Link>
          <Link href="/blog">Writing</Link>
          <Link href="/resume">Résumé</Link>
        </p>
      </main>
    </div>
  )
}
