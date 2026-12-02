import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { SiteChrome } from "@/components/site-chrome"
import { posts } from "@/lib/posts"

export default function NotFound() {
  return (
    <div className="site-shell">
      <Navbar />
      <main className="site-main">
        <header className="page-header">
          <p className="page-kicker">Error 404</p>
          <h1 className="page-title">Nothing here.</h1>
          <p className="page-intro">The page may have moved. The command menu (⌘K) will find what you were looking for.</p>
          <p className="link-row">
            <Link href="/">Home</Link>
            <Link href="/blog">Writing</Link>
            <Link href="/resume">Résumé</Link>
          </p>
        </header>
      </main>
      <SiteChrome posts={posts.map((p) => ({ slug: p.slug, title: p.title }))} />
    </div>
  )
}
