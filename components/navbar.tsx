"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const links = [
  { href: "/blog", label: "Writing" },
  { href: "/now", label: "Now" },
  { href: "/resume", label: "Résumé" },
]

/** Both words are rendered and the stylesheet shows the one that names the other theme, so the label is right before any script runs. */
export function ThemeToggle({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent("theme:toggle"))}
      title="Switch theme (t)"
      aria-keyshortcuts="t"
    >
      <span className="when-light">Dark</span>
      <span className="when-dark">Light</span>
    </button>
  )
}

export function SearchButton() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("cmd:open"))} title="Search pages and essays (⌘K)">
      Search
    </button>
  )
}

export function Navbar() {
  const pathname = usePathname()

  function isCurrent(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <header className="site-header keyed">
      <Link href="/" className="site-mark key" aria-label="Aaryan Singh, home" aria-current={pathname === "/" ? "page" : undefined}>
        <span className="mark" aria-hidden="true" />
      </Link>
      <nav className="site-nav" aria-label="Main">
        {links.map((l) => (
          <Link key={l.href} href={l.href} aria-current={isCurrent(l.href) ? "page" : undefined}>
            {l.label}
          </Link>
        ))}
        <a href="https://github.com/maskjelly" rel="noopener">GitHub</a>
        <ThemeToggle className="nav-theme" />
      </nav>
    </header>
  )
}
