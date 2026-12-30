/** Live catalogue totals from formpakka.com, the same numbers its own job list uses. */
export type FormPakkaStats = { notices: number; open: number; vacancies: number; restricted: number; seats: number; upcoming: number; posts: number }

export async function formPakkaStats(): Promise<FormPakkaStats | null> {
  try {
    const response = await fetch("https://formpakka.com/api/openings", { next: { revalidate: 1800 }, signal: AbortSignal.timeout(5000) })
    if (!response.ok) return null
    const d = await response.json()
    const numbers = [d.listed, d.open, d.vacancies, d.restrictedVacancies, d.seats, d.upcoming]
    if (!numbers.every(n => Number.isInteger(n) && n >= 0)) return null
    const [notices, open, vacancies, restricted, seats, upcoming] = numbers as number[]
    return { notices, open, vacancies, restricted, seats, upcoming, posts: vacancies + restricted + seats }
  } catch {
    return null
  }
}
