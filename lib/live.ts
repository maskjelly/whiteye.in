import { activity, GITHUB_USER } from "./activity"

export { GITHUB_USER }

export type LiveStats = {
  fetchedAt: string
  followers: number | null
  /** Original public repositories shown on the site, excluding forks and hidden projects. */
  publicRepos: number | null
  stars: number | null
  languages: { name: string; count: number }[]
  /** Repositories with a detected language, including those outside the top six. */
  languageTotal: number
  contributions: Awaited<ReturnType<typeof activity>>
}

const HIDDEN = /mausbot/i
const PAGE_SIZE = 100

type Repo = {
  name: string
  private: boolean
  fork: boolean
  stargazers_count: number
  language: string | null
}

async function github<T>(path: string, signal: AbortSignal): Promise<T | null> {
  try {
    const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "whiteye.in" }
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}${path}`, {
      headers, next: { revalidate: 1800 }, signal,
    })
    return res.ok ? await res.json() as T : null
  } catch {
    return null
  }
}

// A failed or inconsistent page invalidates the whole sample. A first page of
// 100 repos cannot tell us how many stars or languages the account has.
async function repositories(signal: AbortSignal) {
  const repos = new Map<string, Repo>()
  for (let page = 1; !signal.aborted; page++) {
    const batch = await github<Repo[]>(`/repos?type=owner&sort=full_name&per_page=${PAGE_SIZE}&page=${page}`, signal)
    if (!Array.isArray(batch)) return null
    for (const repo of batch) {
      if (!repo?.name || repos.has(repo.name) || typeof repo.private !== "boolean" ||
          typeof repo.fork !== "boolean" || !Number.isSafeInteger(repo.stargazers_count) ||
          (repo.language !== null && typeof repo.language !== "string")) return null
      repos.set(repo.name, repo)
    }
    if (batch.length < PAGE_SIZE) return [...repos.values()].filter(repo => !repo.private)
  }
  return null
}

export async function getLiveStats(): Promise<LiveStats> {
  const signal = AbortSignal.timeout(8000)
  const [user, repos, contributions] = await Promise.all([
    github<{ followers: number; public_repos: number }>("", signal),
    repositories(signal),
    activity(),
  ])

  // GitHub's public_repos includes forks, so compare before filtering.
  const complete = repos && (user?.public_repos == null || repos.length === user.public_repos)
  const own = complete ? repos.filter(repo => !repo.fork && !HIDDEN.test(repo.name)) : null
  const languages = new Map<string, number>()
  for (const repo of own ?? []) {
    if (repo.language) languages.set(repo.language, (languages.get(repo.language) ?? 0) + 1)
  }

  return {
    fetchedAt: new Date().toISOString(),
    followers: user?.followers ?? null,
    publicRepos: own?.length ?? null,
    stars: own?.reduce((sum, repo) => sum + repo.stargazers_count, 0) ?? null,
    languages: [...languages.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, 6),
    languageTotal: [...languages.values()].reduce((sum, count) => sum + count, 0),
    contributions,
  }
}
