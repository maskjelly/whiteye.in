"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { XpIcon } from "./xp-icons"

export const entries = [
  { name: "About me", href: "/about", icon: "user" },
  { name: "Projects", href: "/projects", icon: "folder" },
  { name: "Achievements", href: "/#achievements", icon: "trophy" },
  { name: "Writing", href: "/blog", icon: "notepad" },
  { name: "Contact", href: "/contact", icon: "mail" },
  { name: "Windows XP", href: "/xp", icon: "computer" },
]

export function DeskMenu() {
  const menu = useRef<HTMLElement>(null)
  const [selected, setSelected] = useState(0)

  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
      if (!menu.current || menu.current.getBoundingClientRect().bottom <= 0) return
      const links = menu.current?.querySelectorAll("a")
      if (!links || (document.activeElement !== document.body && !menu.current?.contains(document.activeElement))) return
      if (event.key === "Enter" && document.activeElement === document.body) {
        links[selected].click()
        return
      }
      const columns = links[0].offsetTop === links[1].offsetTop ? 2 : 1
      let delta: number
      if (event.key === "ArrowDown") delta = columns
      else if (event.key === "ArrowUp") delta = -columns
      else if (columns === 2 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) delta = selected % 2 ? -1 : 1
      else return
      event.preventDefault()
      links[(selected + delta + links.length) % links.length].focus()
    }
    window.addEventListener("keydown", navigate)
    return () => window.removeEventListener("keydown", navigate)
  }, [selected])

  return (
    <nav ref={menu} className="desk-menu" aria-label="Main">
      {entries.map(({ name, href, icon }, index) => (
        <Link key={href} href={href} aria-label={name} data-selected={selected === index}
          onPointerEnter={() => {
            if (!menu.current?.contains(document.activeElement)) setSelected(index)
          }}
          onFocus={() => setSelected(index)}>
          <XpIcon name={icon} size={32} />
          {name}
        </Link>
      ))}
    </nav>
  )
}
