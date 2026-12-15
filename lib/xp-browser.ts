export const BROWSER_HOME = "about:home"
export const SITE = "https://whiteye.in"
const SEARCH = "about:search?"

const scheme = /^[a-z][a-z\d+.-]*:/i
const hostPort = /^(?:localhost|[^\s/:]+\.[^\s/:]+):\d+(?:[/?#]|$)/i

export function normalizeWebAddress(input: string): string {
  const value = input.trim()
  if (value === BROWSER_HOME) return BROWSER_HOME
  if (!value) throw new Error("Enter a website address or a search term.")
  const hasScheme = scheme.test(value) && !hostPort.test(value)
  let url: URL
  try {
    url = new URL(hasScheme ? value : `https://${value.replace(/^\/\//, "")}`)
  } catch {
    throw new Error("That address doesn’t look right. Try https://wikipedia.org.")
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Use a website address starting with https:// or http://.")
  }
  if (url.username || url.password) {
    throw new Error("Use a website address without a username or password.")
  }
  return url.href
}

export function searchQuery(address: string): string {
  return address.startsWith(SEARCH)
    ? new URLSearchParams(address.slice(SEARCH.length)).get("q") ?? ""
    : ""
}

// Only the address bar interprets plain text as a search. Never pass an
// unvalidated history, bookmark or search value directly to an iframe.
export function browserAddress(input: string, origin: string): string {
  const value = input.trim()
  if (!value || value === BROWSER_HOME) return normalizeWebAddress(value)
  if (/^\/[^/]/.test(value) || value === "/") {
    return browserAddress(new URL(value, SITE).href, origin)
  }
  const host = value.split(/[/?#]/)[0]
  if (
    !scheme.test(value) && !value.startsWith("//") &&
    (!host.includes(".") || /\s/.test(host)) &&
    !/^(localhost|\[[\da-f:]+\])(:\d+)?$/i.test(host)
  ) {
    return SEARCH + new URLSearchParams({ q: value })
  }
  const url = new URL(normalizeWebAddress(value))
  // Keep first-party links on the running deployment, including local preview.
  if (url.origin === origin || url.origin === SITE) {
    const page = url.pathname.replace(/^\/xp(?=\/blog(?:\/|$))/, "")
    return SITE + page + url.search + url.hash
  }
  return url.href
}

const externalOnly = new Set([
  "github.com", "google.com", "bing.com", "duckduckgo.com", "x.com",
  "twitter.com", "linkedin.com", "facebook.com", "instagram.com", "youtube.com",
])

export function frameDestination(address: string, origin: string) {
  const url = new URL(normalizeWebAddress(address))
  if (url.origin === SITE || url.origin === origin) {
    if (/^\/xp(?:\/|$)/i.test(url.pathname)) {
      return { message: "This desktop is already open. Use a new tab for another desktop." }
    }
    return { src: origin + url.pathname + url.search + url.hash }
  }
  if (url.protocol === "http:" && origin.startsWith("https:")) {
    return { message: "This address uses HTTP. Open it in a new tab or try HTTPS." }
  }
  if (externalOnly.has(url.hostname.replace(/^www\./, ""))) {
    return { message: "This site opens in a separate tab." }
  }
  return { src: url.href }
}

export type BrowserHistory = { entries: string[]; index: number }

export function visitAddress(
  history: BrowserHistory,
  address: string
): BrowserHistory {
  if (history.entries[history.index] === address) return history
  const entries = [...history.entries.slice(0, history.index + 1), address]
  return { entries, index: entries.length - 1 }
}

export function readFavorites(value: string | null): string[] {
  try {
    const data: unknown = JSON.parse(value ?? "[]")
    if (!Array.isArray(data)) return []
    return [...new Set(data.filter((entry): entry is string => {
      try {
        return typeof entry === "string" && entry !== BROWSER_HOME && normalizeWebAddress(entry) === entry
      } catch {
        return false
      }
    }))]
  } catch {
    return []
  }
}
