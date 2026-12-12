"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ThemeSwitch } from "./theme"

const links = [
  ["/about", "About"],
  ["/blog", "Writing"],
  ["/projects", "Projects"],
  ["/play", "Play"],
  ["/contact", "Contact"],
]

export function Navbar() {
  const path = usePathname()
  return (
    <header className="letterhead">
      <Link className="home-mark" href="/" aria-label="Aaryan Singh home" aria-current={path === "/" ? "page" : undefined}>
        whiteye
        <svg aria-hidden="true" viewBox="0 0 105 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M3 9Q38 1 102 4 67 4 47 9" />
        </svg>
      </Link>
      <nav aria-label="Main" id="site-nav">
        {links.map(([href, name]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : path.startsWith(href + "/") ? "location" : undefined}>{name}</Link>
        ))}
      </nav>
      <div className="desk-controls"><ThemeSwitch /></div>
    </header>
  )
}
