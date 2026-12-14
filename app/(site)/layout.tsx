import type { Viewport } from "next"
import Link from "next/link"
import localFont from "next/font/local"
import { Navbar } from "@/components/navbar"
import { KeepTheme } from "@/components/theme"
import "./monolith.css"

// Inscriptions. Latin subset, weights 400 to 900.
const cinzel = localFont({ src: "./fonts/cinzel.woff2", weight: "400 900", variable: "--cinzel", fallback: ["Times New Roman", "serif"] })

// Text and data.
const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader-normal.woff2", weight: "200 800", style: "normal" },
    { path: "./fonts/newsreader-italic.woff2", weight: "200 800", style: "italic" },
  ],
  variable: "--newsreader",
  fallback: ["Georgia", "serif"],
})

// Pearl marble, the day stone (--stone in app/globals.css) and the theme a first visit gets. KeepTheme corrects it for night.
export const viewport: Viewport = { themeColor: "#f0f2f3" }

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`site-shell ${cinzel.variable} ${newsreader.variable}`}>
      <KeepTheme />
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar />
      <main id="main" className="site-main" tabIndex={-1}>{children}</main>
      <footer className="site-footer">
        <Link href="/">© Aaryan Singh</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/resume">Résumé</Link>
        <Link href="/now">Now</Link>
        <Link href="/uses">Uses</Link>
        <a href="/feed.xml">RSS</a>
        <a href="https://github.com/maskjelly/whiteye.in">Source</a>
        <a href="/llms.txt">For agents</a>
      </footer>
    </div>
  )
}
