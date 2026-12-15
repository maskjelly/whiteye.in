"use client"

import { useEffect } from "react"

// A link to a closed <details> normally scrolls to its summary without opening it.
export function AnswerAnchor() {
  useEffect(() => {
    function reveal() {
      const target = document.getElementById(window.location.hash.slice(1))
      if (!(target instanceof HTMLDetailsElement)) return
      target.open = true
      target.scrollIntoView({ block: "start" })
    }

    reveal()
    window.addEventListener("hashchange", reveal)
    return () => window.removeEventListener("hashchange", reveal)
  }, [])

  return null
}
