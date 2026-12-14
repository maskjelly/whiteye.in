"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { toggleTheme } from "./theme"

const links = [
  ["/about", "About"],
  ["/blog", "Writing"],
  ["/projects", "Projects"],
  ["/contact", "Contact"],
]

export function Navbar() {
  const path = usePathname()
  const section = path === "/plain-corners" ? "/projects" : `/${path.split("/")[1]}`
  return (
    <header className="site-head">
      <Link className="mark" href="/" aria-label="Aaryan Singh home" aria-current={path === "/" ? "page" : undefined}>whiteye</Link>
      <nav aria-label="Main" id="site-nav">
        {links.map(([href, name]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : section === href ? "location" : undefined}>{name}</Link>
        ))}
      </nav>
      <button type="button" className="theme-tile" onClick={toggleTheme} aria-label="Switch between day and night" title="Switch between day and night">
        <i aria-hidden="true" />
      </button>
    </header>
  )
}
