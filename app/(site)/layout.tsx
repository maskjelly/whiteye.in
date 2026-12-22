import type { Viewport } from "next"
import Link from "next/link"
import { LinkPreviews } from "@/components/link-previews"
import { Navbar } from "@/components/navbar"
import { sans } from "./font"
import "./site.css"

export const viewport: Viewport = { themeColor: "#0c0e10", colorScheme: "dark" }

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`site-shell ${sans.variable}`}>
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar />
      <main id="main" className="site-main" tabIndex={-1}>{children}</main>
      <LinkPreviews />
      <footer className="site-footer">
        <Link href="/">© 2026 Aaryan Singh</Link>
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
