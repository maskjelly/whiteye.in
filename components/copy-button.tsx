"use client"

import { useState } from "react"

export default function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      const ta = document.createElement("textarea")
      ta.value = code
      ta.style.position = "fixed"
      ta.style.opacity = "0"
      document.body.appendChild(ta)
      ta.select()
      try {
        if (document.execCommand("copy")) {
          setCopied(true)
          setTimeout(() => setCopied(false), 1400)
        }
      } catch {
        /* noop */
      }
      document.body.removeChild(ta)
    }
  }

  return (
    <button type="button" onClick={handleCopy} className="code-copy" aria-live="polite">
      {copied ? "Copied" : "Copy"}
    </button>
  )
}
