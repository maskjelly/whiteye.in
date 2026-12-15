"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const links = [
  ["/blog", "Writing"],
  ["/projects", "Projects"],
  ["/about", "About"],
  ["/contact", "Contact"],
]

export function Navbar() {
  const path = usePathname()
  return (
    <header className="letterhead">
      <Link className="home-mark" href="/" aria-label="Aaryan Singh home" aria-current={path === "/" ? "page" : undefined}>
        whiteye
      </Link>
      <nav aria-label="Main" id="site-nav">
        {links.map(([href, name]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : path.startsWith(href + "/") ? "location" : undefined}>{name}</Link>
        ))}
      </nav>
    </header>
  )
}
