"use client"

import { useLayoutEffect } from "react"

/** The browser's own chrome takes the colour of the stone. The theme follows data-theme, not the system setting,
    so the tag is set by hand. Pages outside the site define no --stone and keep the colours in app/layout.tsx. */
function paintChrome() {
  const stone = getComputedStyle(document.documentElement).getPropertyValue("--stone").trim()
  if (!stone) return
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    if (meta.content !== stone) meta.content = stone
  }
}

export function toggleTheme() {
  const root = document.documentElement
  const theme = root.dataset.theme === "day" ? "night" : "day"
  root.dataset.theme = theme
  try {
    localStorage.setItem("whiteye-theme", theme)
  } catch {
    // The change still lasts for this visit when storage is disabled.
  }
  paintChrome()
}

/** Applies the stored theme once the page is in the browser. A page that calls notFound() while rendering is drawn
    entirely on the client, where the inline script in app/layout.tsx never runs; this repeats its rule. */
export function KeepTheme() {
  useLayoutEffect(() => {
    try {
      const theme = localStorage.getItem("whiteye-theme")
      if (theme === "day" || !theme) document.documentElement.dataset.theme = "day"
    } catch {
      // Without storage the page keeps the theme it already has.
    }
    paintChrome()
    // Next writes the tag again on every navigation.
    const head = new MutationObserver(paintChrome)
    head.observe(document.head, { childList: true, subtree: true, attributeFilter: ["content"] })
    return () => head.disconnect()
  }, [])
  return null
}

