"use client"

import { useState } from "react"

type Day = { date: string; count: number; level: number }
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" })

export function ContributionCalendar({ days }: { days: Day[] }) {
  const [index, setIndex] = useState<number | null>(null)
  const active = index ?? days.length - 1
  const day = days[active]
  const label = `${dateFormat.format(new Date(day.date))} · ${day.count} contribution${day.count === 1 ? "" : "s"}`

  return (
    <div className="activity-chart">
      <div className="calendar" role="slider" aria-label="Daily GitHub contributions" tabIndex={0}
        aria-valuemin={0} aria-valuemax={days.length - 1} aria-valuenow={active} aria-valuetext={label}
        onFocus={() => setIndex(active)}
        onBlur={() => setIndex(null)}
        onPointerLeave={event => {
          if (event.pointerType === "mouse" && !event.currentTarget.matches(":focus-visible")) setIndex(null)
        }}
        onKeyDown={event => {
          const positions: Record<string, number> = {
            ArrowLeft: active - 1, ArrowRight: active + 1, ArrowUp: active + 1, ArrowDown: active - 1,
            PageUp: active + 7, PageDown: active - 7, Home: 0, End: days.length - 1,
          }
          if (!Object.hasOwn(positions, event.key)) return
          event.preventDefault()
          setIndex(Math.max(0, Math.min(days.length - 1, positions[event.key])))
        }}>
        {days.map(({ date, level }, i) => (
          <span key={date} data-level={level} data-active={i === index} aria-hidden="true"
            onPointerEnter={() => setIndex(i)} onClick={() => setIndex(i)} />
        ))}
      </div>
      <div className="calendar-caption">
        {index === null ? "Daily contributions" : label}
        <span aria-hidden="true">Less {[0, 1, 2, 3, 4].map(level => <i key={level} data-level={level} />)} More</span>
      </div>
    </div>
  )
}
