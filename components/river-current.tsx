"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

export function RiverCurrent({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLButtonElement>(null)
  const [dive, setDive] = useState(false)
  // Reduced motion and Pause stop the CSS animations, so animationend alone
  // cannot reset the ripple after a tap.
  useEffect(() => {
    if (!dive) return
    const reset = window.setTimeout(() => setDive(false), 1750)
    return () => clearTimeout(reset)
  }, [dive])

  useEffect(() => {
    const button = stage.current!
    const observer = new IntersectionObserver(([entry]) => {
      button.parentElement!.toggleAttribute("data-away", !entry.isIntersecting)
    })
    observer.observe(button)
    return () => observer.disconnect()
  }, [])

  return (
    <button ref={stage} type="button" className="current" aria-label="Send a ripple through the river"
      data-dive={dive} onClick={() => setDive(true)}>
      {children}
    </button>
  )
}
