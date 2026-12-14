"use client"

import { useMemo, useState } from "react"
import { seeded, tessera } from "./monolith/tessera"

type Day = { date: string; count: number; level: number }
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" })
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" })
const reading = ({ date, count }: Day) => `${dateFormat.format(new Date(date))} · ${count} contribution${count === 1 ? "" : "s"}`
const PITCH = 10

/** The year as a mosaic panel: one tessera a day, a week to a column, the top of the scale for the busiest days. */
export function ContributionCalendar({ days }: { days: Day[] }) {
  const [index, setIndex] = useState<number | null>(null)
  const active = index ?? days.length - 1
  const label = reading(days[active])

  const { tiles, months, weeks } = useMemo(() => {
    const rand = seeded(days.length)
    const offset = new Date(days[0].date).getUTCDay()
    const weeks = Math.ceil((days.length + offset) / 7)
    const months: { week: number; name: string }[] = []
    const tiles = days.map(({ date }, i) => {
      const cell = i + offset, week = Math.floor(cell / 7)
      // A month is named at its first full week, clear of the panel's right edge.
      if (date.endsWith("-01")) {
        const at = cell % 7 ? week + 1 : week
        if (at < weeks - 2) months.push({ week: at, name: monthFormat.format(new Date(date)) })
      }
      return tessera(rand, week * PITCH, (cell % 7) * PITCH, PITCH, 1.7, 0.5)
    })
    return { tiles, months, weeks }
  }, [days])

  return (
    <figure className="mosaic-panel">
      <div className="mosaic-slider" role="slider" aria-label="Daily GitHub contributions" tabIndex={0}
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
        <svg className="mosaic" viewBox={`0 0 ${weeks * PITCH} ${7 * PITCH}`} aria-hidden="true" focusable="false">
          {tiles.map((d, i) => (
            <path key={days[i].date} d={d} data-level={days[i].level} data-active={i === index}
              onPointerEnter={() => setIndex(i)} onClick={() => setIndex(i)}>
              <title>{reading(days[i])}</title>
            </path>
          ))}
        </svg>
      </div>
      <div className="mosaic-months" aria-hidden="true">
        {months.map(({ week, name }) => <span key={week} style={{ left: `${(week / weeks * 100).toFixed(2)}%` }}>{name}</span>)}
      </div>
      <figcaption>
        <span>{index === null ? "Daily contributions" : label}</span>
        <span className="mosaic-key" aria-hidden="true">Less {[0, 1, 2, 3, 4].map(level => <i key={level} data-level={level} />)} More</span>
      </figcaption>
    </figure>
  )
}
