import calendar from "./github-calendar.json"

export const GITHUB_USER = "maskjelly"

type ContributionDay = { date: string; count: number; level: number }

function parseContributions(html: string): ContributionDay[] {
  const days = new Map<string, ContributionDay>()
  const ids = new Map<string, string>()
  for (const m of html.matchAll(/<td[^>]*?data-date="(\d{4}-\d{2}-\d{2})"[^>]*?>/g)) {
    const tag = m[0]
    const id = /id="([^"]+)"/.exec(tag)?.[1]
    const level = Number(/data-level="(\d)"/.exec(tag)?.[1] ?? 0)
    days.set(m[1], { date: m[1], count: 0, level })
    if (id) ids.set(id, m[1])
  }
  for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const date = ids.get(m[1])
    const n = /^(\d[\d,]*) contribution/.exec(m[2].trim())
    if (date && n) days.get(date)!.count = Number(n[1].replace(/,/g, ""))
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date))
}

function summarize(days: ContributionDay[]) {
  const total = days.reduce((s, d) => s + d.count, 0)
  let streak = 0
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) streak++
    else if (i === days.length - 1) continue
    else break
  }
  const best = days.reduce<ContributionDay | null>((b, d) => (!b || d.count > b.count ? d : b), null)
  return { total, days, streak, best }
}

// Keep the last public whiteye.in calendar available during GitHub outages.
export async function activity() {
  try {
    const response = await fetch(`https://github.com/users/${GITHUB_USER}/contributions`, {
      headers: { "User-Agent": "whiteye.in" },
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(8000),
    })
    if (response.ok) {
      const days = parseContributions(await response.text())
      if (days.length >= 365 && days.every(day => !day.level || day.count)) return summarize(days)
    }
  } catch {
    // Fall back to the dated snapshot below.
  }

  const start = Date.parse(calendar.start)
  return summarize(calendar.counts.map((count, i) => ({
    count,
    level: Number(calendar.levels[i]),
    date: new Date(start + i * 86400000).toISOString().slice(0, 10),
  })))
}
