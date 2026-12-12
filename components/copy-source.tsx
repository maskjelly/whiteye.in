"use client"

import { useEffect, useRef, useState } from "react"

export function CopySource({ citation }: { citation: string }) {
  const [state, setState] = useState<"ready" | "copied" | "manual">("ready")
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(citation)
      setState("copied")
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setState("ready"), 2200)
    } catch {
      setState("manual")
    }
  }

  return (
    <>
      <button type="button" className="copy-source" onClick={copy} aria-live="polite">
        {state === "copied" ? "Copied ✓" : "Copy citation"}
      </button>
      {state === "manual" && (
        <textarea className="source-text" aria-label="Citation to copy" readOnly rows={4}
          value={citation} onFocus={event => event.currentTarget.select()} />
      )}
    </>
  )
}
