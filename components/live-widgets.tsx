"use client"

import { useEffect, useState } from "react"

/** The hour and minute in Assam, as part of a sentence. Renders nothing until the browser knows the time. */
export function LocalClock({ before, after }: { before?: string; after?: string }) {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  if (!now) return null
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }).format(now)
  return (
    <>
      {before}
      <time dateTime={now.toISOString()}>{time}</time>
      {after}
    </>
  )
}

export function RelativeTime({ iso }: { iso: string }) {
  const [label, setLabel] = useState<string | null>(null)
  useEffect(() => {
    const fmt = new Intl.RelativeTimeFormat("en", { numeric: "auto" })
    const update = () => {
      const s = (new Date(iso).getTime() - Date.now()) / 1000
      const a = Math.abs(s)
      setLabel(
        a < 60
          ? fmt.format(Math.round(s), "second")
          : a < 3600
            ? fmt.format(Math.round(s / 60), "minute")
            : a < 86400
              ? fmt.format(Math.round(s / 3600), "hour")
              : fmt.format(Math.round(s / 86400), "day"),
      )
    }
    update()
    const id = setInterval(update, 30000)
    return () => clearInterval(id)
  }, [iso])
  return <time dateTime={iso}>{label ?? new Date(iso).toISOString().slice(0, 10)}</time>
}
