import { useEffect, useState, type FormEvent } from "react"
import { projectItems } from "@/lib/project-items"
import type { PostMeta } from "@/lib/posts"
import { SITE } from "@/lib/xp-browser"
import { XpIcon } from "./xp-icons"

export const quickLinks = [
  { title: "Whiteye", url: SITE + "/", icon: "user" },
  { title: "Writing", url: SITE + "/blog", icon: "notepad" },
  { title: "Wikipedia", url: "https://en.wikipedia.org/wiki/Main_Page", icon: "documents" },
  { title: "The Rust Book", url: "https://doc.rust-lang.org/book/", icon: "folder" },
  { title: "Windows XP", url: "https://en.wikipedia.org/wiki/Windows_XP", icon: "computer" },
]

type Navigate = (address: string) => void

export function StartPage({ navigate }: { navigate: Navigate }) {
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    navigate(String(new FormData(event.currentTarget).get("query")))
  }
  return (
    <div className="internet-home">
      <div className="internet-landscape">
        <h2><XpIcon name="user" size={42} />whiteye.in</h2>
        <form onSubmit={search} role="search">
          <input name="query" aria-label="Search or enter a website" placeholder="Search or enter a website" required autoComplete="off" />
          <button className="xp-button"><XpIcon name="search" size={20} /> Search</button>
        </form>
        <p>Search Whiteye and Wikipedia, or visit a website.</p>
      </div>
      <nav aria-label="Quick links">
        {quickLinks.map(({ title, url, icon }) => (
          <button key={url} onClick={() => navigate(url)}>
            <XpIcon name={icon} size={32} />
            {title}
          </button>
        ))}
      </nav>
    </div>
  )
}

type Hit = { title: string; url: string; description?: string }

function localResults(posts: PostMeta[], query: string): Hit[] {
  const pages = [
    { title: "About Aaryan Singh", url: SITE + "/about", description: "maskjelly · Founding Engineer at LinkMe · Assam, India" },
    { title: "Projects", url: SITE + "/projects", description: "Source code, demos and benchmarks" },
    { title: "Résumé", url: SITE + "/resume", description: "Resume, work experience and open source" },
    { title: "Contact", url: SITE + "/contact", description: "Email Aaryan, GitHub and X" },
    { title: "Writing", url: SITE + "/blog", description: "Essays on systems and performance" },
    ...projectItems.map(({ title, description }) => ({ title, description, url: SITE + "/projects#" + title.replaceAll(" ", "-") })),
    ...posts.map(({ slug, title, description }) => ({ title, description, url: SITE + "/blog/" + slug })),
  ]
  const terms = query.toLowerCase().split(/\s+/)
  return pages.filter(({ title, description, url }) => {
    const text = [title, description, url].join(" ").toLowerCase()
    return terms.every((term) => text.includes(term))
  })
}

async function wikipedia(query: string, signal: AbortSignal): Promise<Hit[]> {
  const params = new URLSearchParams({ action: "opensearch", search: query, limit: "6", format: "json", origin: "*" })
  const response = await fetch(`https://en.wikipedia.org/w/api.php?${params}`, {
    signal, credentials: "omit", referrerPolicy: "no-referrer",
  })
  if (!response.ok) throw new Error("Wikipedia unavailable")
  const [, names, , links]: [string, string[], string[], string[]] = await response.json()
  return names.flatMap((title, index) => {
    const url = links[index]
    return typeof title === "string" && url?.startsWith("https://en.wikipedia.org/wiki/") ? [{ title, url }] : []
  })
}

export function SearchPage({ query, navigate, posts }: { query: string; navigate: Navigate; posts: PostMeta[] }) {
  const [results, setResults] = useState<Hit[] | "pending" | "unavailable">("pending")
  const local = localResults(posts, query)
  useEffect(() => {
    const request = new AbortController()
    const timer = setTimeout(() => request.abort(), 8000)
    wikipedia(query, request.signal)
      .then(setResults)
      .catch(() => setResults("unavailable"))
      .finally(() => clearTimeout(timer))
    return () => {
      clearTimeout(timer)
      request.abort()
    }
  }, [query])

  function hits(items: Hit[]) {
    return items.map(({ title, url, description }) => (
      <div key={url}>
        <a href={url} onClick={(event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          navigate(url)
        }}>{title}</a>
        {description && <p>{description}</p>}
      </div>
    ))
  }

  return (
    <section className="internet-results">
      <h2>Results for “{query}”</h2>
      <a href={`https://duckduckgo.com/?q=${encodeURIComponent(query)}`} target="_blank" rel="noopener noreferrer">
        Search the web with DuckDuckGo ↗
      </a>
      {local.length > 0 && <><h3>Whiteye</h3>{hits(local)}</>}
      <h3>Wikipedia</h3>
      <div aria-live="polite">
        {results === "pending" ? "Searching Wikipedia…" :
          results === "unavailable" ? "Wikipedia didn’t respond. Try Refresh or search the web." :
          !results.length ? "No matching articles. Try another search." : hits(results)}
      </div>
    </section>
  )
}
