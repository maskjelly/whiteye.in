import Link from "next/link"
import { Navbar, SearchButton, ThemeToggle } from "@/components/navbar"
import { SiteChrome } from "@/components/site-chrome"
import { posts } from "@/lib/posts"

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="site-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="site-main" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer keyed">
        <span className="key">© {new Date().getFullYear()}</span>
        <nav className="site-footer-links gloss" aria-label="Footer">
          <Link href="/about">About</Link>
          <a href="/feed.xml">RSS</a>
          <a href="/llms.txt">llms.txt</a>
          <a href="https://github.com/maskjelly/whiteye.in" rel="noopener">Source</a>
          <a href="/xp">XP desktop</a>
          <SearchButton />
          <ThemeToggle className="footer-theme" />
        </nav>
      </footer>
      <SiteChrome posts={posts.map((p) => ({ slug: p.slug, title: p.title }))} />
    </div>
  )
}
