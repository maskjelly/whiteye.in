"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { ArrowUpRight, Menu, X } from "lucide-react"
import { RoomTools } from "./room-tools"
import { Music } from "./music"
import { ThemeSwitch } from "./theme"

const links = [
  ["/projects", "Projects"],
  ["/blog", "Writing"],
  ["/#achievements", "Achievements"],
  ["/about", "About"],
  ["/contact", "Contact"],
]

export function Navbar() {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    setOpen(false)
    try {
      if (!localStorage.getItem("whiteye-theme")) {
        document.documentElement.dataset.theme = path === "/train" ? "night" : "day"
      }
    } catch { /* Keep the current theme if storage is unavailable. */ }
  }, [path])
  if (path === "/train") return (
    <header className="masthead">
      <RoomTools />
      <div className="desk-controls"><Music /><ThemeSwitch /></div>
    </header>
  )
  return (
    <header className="studio-header" onKeyDown={event => {
      if (event.key === "Escape" && open) {
        setOpen(false)
        document.getElementById("menu-toggle")?.focus()
      }
    }}>
      <Link className="studio-brand" href="/" aria-label="Aaryan Singh home" onClick={() => setOpen(false)}>
        <svg aria-hidden="true" viewBox="0 0 46 32" fill="none">
          <path d="M2 16C10 -2 32 -5 44 16C36 35 13 37 2 16Z" fill="currentColor"/>
          <circle cx="23" cy="16" r="10.5" fill="var(--bg)"/>
          <circle cx="23" cy="16" r="6.7" fill="#ff581d"/>
          <circle cx="25.7" cy="13.3" r="2" fill="white"/>
        </svg>
        whiteye
      </Link>
      <nav className="studio-nav" id="site-nav" aria-label="Main" data-open={open}>
        {links.map(([href, name]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}
            aria-current={path === href ? "page" : path.startsWith(href + "/") ? "location" : undefined}>
            {name}{href === "/contact" && <ArrowUpRight size={16} />}
          </Link>
        ))}
      </nav>
      {path !== "/" && <div className="desk-controls"><ThemeSwitch /></div>}
      <button id="menu-toggle" type="button" aria-label="Menu" aria-expanded={open}
        aria-controls="site-nav" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
    </header>
  )
}
