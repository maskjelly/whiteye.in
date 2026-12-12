"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { RoomTools } from "./room-tools"
import { Music } from "./music"
import { ThemeSwitch } from "./theme"
import { Whiteye } from "./pixels"
import { XpIcon } from "./xp-icons"
import { entries } from "./desk-menu"

const links = [...entries, { href: "/resume", name: "Résumé", icon: "documents" }]

function RoomLink({ onClick }: { onClick?: () => void }) {
  return (
    <Link className="wordmark" href="/" aria-label="Back to Aaryan’s homepage" onClick={onClick}>
      <span className="room-view" />
      <span className="brand"><Whiteye />whiteye</span>
      <span className="room-caption">← Back home</span>
    </Link>
  )
}

function PageLinks({ path, open, close }: { path: string; open?: boolean; close?: () => void }) {
  return (
    <nav id="site-nav" aria-label="Site" data-open={open}>
      {links.map(({ href, name, icon }) => (
        <Link key={href} href={href} onClick={close}
          aria-current={path === href ? "page" : path.startsWith(href + "/") ? "location" : undefined}>
          <XpIcon name={icon} size={22} />{name}
        </Link>
      ))}
    </nav>
  )
}

export function RecordMenu() {
  return (
    <aside className="reading-menu record-menu">
      <RoomLink />
      <PageLinks path="/#achievements" />
    </aside>
  )
}

export function Navbar() {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])

  return (
    <header className={path === "/" ? "masthead" : "masthead reading-menu"} onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false)
        document.getElementById("menu-toggle")?.focus()
      }
    }}>
      {path !== "/" && <RoomLink onClick={() => setOpen(false)} />}
      {path === "/" && <RoomTools />}
      <div className="desk-controls">
        <Music />
        <ThemeSwitch />
        {path !== "/" && <button id="menu-toggle" type="button" aria-label="Menu" aria-expanded={open}
          aria-controls="site-nav" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>}
      </div>
      {path !== "/" && <PageLinks path={path} open={open} close={() => setOpen(false)} />}
    </header>
  )
}
