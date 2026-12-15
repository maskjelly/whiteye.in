import Link from "next/link"
import localFont from "next/font/local"
import { Navbar } from "@/components/navbar"
import "./portfolio.css"
import "./letters.css"

const geist = localFont({ src: "./fonts/geist.woff2", weight: "100 900", variable: "--geist" })

const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader-normal.woff2", weight: "200 800", style: "normal" },
    { path: "./fonts/newsreader-italic.woff2", weight: "200 800", style: "italic" },
  ],
  variable: "--newsreader",
  fallback: ["Georgia", "serif"],
})
const handwriting = localFont({ src: "./fonts/caveat.woff2", weight: "400 700", variable: "--hand" })

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`site-shell ${geist.variable} ${newsreader.variable} ${handwriting.variable}`}>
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
        <a href="/xp">XP</a>
      </footer>
    </div>
  )
}
