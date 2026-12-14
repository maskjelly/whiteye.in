const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

/** Post dates are written as "jun 07, 2026"; read them as UTC so the day never shifts. */
export function parseDate(date: string): Date {
  return new Date(`${date} UTC`)
}

export function toIso(date: string): string {
  return parseDate(date).toISOString()
}

/** "Jun 7, 2026" for the short dates in data lines. */
export function shortDate(date: string): string {
  return parseDate(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
}

/** "7 June 2026", or "7 Jun 2026" when short. */
export function formatDate(date: string | Date, { short = false, year = true }: { short?: boolean; year?: boolean } = {}): string {
  const d = typeof date === "string" ? parseDate(date) : date
  const month = MONTHS[d.getUTCMonth()]
  return `${d.getUTCDate()}\u00a0${short ? month.slice(0, 3) : month}${year ? `\u00a0${d.getUTCFullYear()}` : ""}`
}

export function yearOf(date: string): number {
  return parseDate(date).getUTCFullYear()
}
