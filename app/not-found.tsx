import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { mona } from "./(site)/font"
import "./(site)/site.css"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <div className={`site-shell ${mona.variable}`}>
      <Navbar />
      <main className="site-main">
        <h1 className="page-title">Page not found</h1>
        <p>The page may have moved. Try <Link href="/">the homepage</Link>, <Link href="/blog">writing</Link> or <Link href="/resume">the résumé</Link>.</p>
      </main>
    </div>
  )
}
