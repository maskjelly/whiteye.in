"use client"

import { Moon, Sun } from "lucide-react"

export function toggleTheme() {
  const root = document.documentElement
  const theme = root.dataset.theme === "day" ? "night" : "day"
  root.dataset.theme = theme
  try {
    localStorage.setItem("whiteye-theme", theme)
  } catch {
    // The change still lasts for this visit when storage is disabled.
  }
}

export function ThemeSwitch() {
  return (
    <button type="button" onClick={toggleTheme} aria-label="Switch between day and night" title="Switch between day and night">
      <Sun className="sun" /><Moon className="moon" />
    </button>
  )
}
