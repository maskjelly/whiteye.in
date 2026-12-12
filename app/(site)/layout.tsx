import Link from "next/link"
import localFont from "next/font/local"
import { Navbar } from "@/components/navbar"
import "./portfolio.css"
import "./room.css"
import "./monsoon.css"

const ink = localFont({ src: "./fonts/fraunces.woff2", weight: "100 900", variable: "--ink-face" })
const geist = localFont({ src: "./fonts/geist.woff2", weight: "100 900", variable: "--geist" })
const pixel = localFont({ src: "./fonts/pixelify-sans.woff2", weight: "400 700", variable: "--pixel" })

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`site-shell ${geist.variable} ${pixel.variable} ${ink.variable}`}>
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar />
      <main id="main" className="site-main" tabIndex={-1}>{children}</main>
      <footer className="site-footer">
        <Link href="/">© Aaryan Singh</Link>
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
