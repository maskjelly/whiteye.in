"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, Menu, X } from "lucide-react"
import { ThemeSwitch } from "./theme"

const links = [
  ["/projects", "Projects"],
  ["/blog", "Writing"],
  ["/#achievements", "Achievements"],
  ["/about", "About"],
  ["/contact", "Contact"],
]

function Eye() {
  const pupil = useRef<SVGGElement>(null)
  useEffect(() => {
    const iris = pupil.current!
    const eye = iris.ownerSVGElement!
    const motion = matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)")
    let frame = 0
    function reset() {
      cancelAnimationFrame(frame)
      iris.removeAttribute("transform")
    }
    function follow(event: PointerEvent) {
      if (!motion.matches || event.pointerType !== "mouse") return
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const rect = eye.getBoundingClientRect()
        if (rect.bottom < 0) return
        const dx = event.clientX - rect.x - rect.width / 2
        const dy = event.clientY - rect.y - rect.height / 2
        const scale = 3 / Math.max(72, Math.hypot(dx, dy))
        iris.setAttribute("transform", `translate(${dx * scale} ${dy * scale})`)
      })
    }
    window.addEventListener("pointermove", follow)
    document.addEventListener("pointerleave", reset)
    motion.addEventListener("change", reset)
    return () => {
      reset()
      window.removeEventListener("pointermove", follow)
      document.removeEventListener("pointerleave", reset)
      motion.removeEventListener("change", reset)
    }
  }, [])
  return (
    <svg aria-hidden="true" viewBox="0 0 46 32" fill="none">
      <path d="M2 16C10 -2 32 -5 44 16C36 35 13 37 2 16Z" fill="currentColor"/>
      <circle cx="23" cy="16" r="10.5" fill="var(--bg)"/>
      <g ref={pupil}>
        <circle cx="23" cy="16" r="6.7" fill="#ff581d"/>
        <circle cx="25.7" cy="13.3" r="2" fill="white"/>
      </g>
    </svg>
  )
}

export function Navbar() {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    function dismiss(event: Event) {
      if (!(event.target as Element).closest(".studio-header")) setOpen(false)
    }
    document.addEventListener("pointerdown", dismiss)
    document.addEventListener("focusin", dismiss)
    return () => {
      document.removeEventListener("pointerdown", dismiss)
      document.removeEventListener("focusin", dismiss)
    }
  }, [open])
  return (
    <header className="studio-header" onKeyDown={event => {
      if (event.key === "Escape" && open) {
        setOpen(false)
        document.getElementById("menu-toggle")?.focus()
      }
    }}>
      <Link className="studio-brand" href="/" aria-label="Aaryan Singh home" onClick={() => setOpen(false)}>
        <Eye />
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
