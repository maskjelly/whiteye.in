"use client"

import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from "react"
import {
  BROWSER_HOME, SITE, browserAddress, frameDestination, readFavorites, searchQuery, visitAddress,
  type BrowserHistory,
} from "@/lib/xp-browser"
import type { PostMeta } from "@/lib/posts"
import { XpIcon, WindowsFlag } from "./xp-icons"
import { quickLinks, SearchPage, StartPage } from "./xp-browser-pages"

const bookmarkKey = "whiteye-xp-favorites"

function display(address: string) {
  return searchQuery(address) || address
}

function pageName(address: string) {
  if (address === BROWSER_HOME) return "Home"
  const query = searchQuery(address)
  return query ? `Search for “${query}”` : address.replace(/^https?:\/\//, "").replace(/\/$/, "")
}

type BrowserProps = {
  posts: PostMeta[]
  active: boolean
  request?: { address: string; id: number }
  onTitleChange: (title: string) => void
  onClose: () => void
}

export default function BrowserApp({ posts, active, request, onTitleChange, onClose }: BrowserProps) {
  const [history, setHistory] = useState<BrowserHistory>({ entries: [BROWSER_HOME], index: 0 })
  const [address, setAddress] = useState(BROWSER_HOME)
  const [reloadKey, setReloadKey] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [menu, setMenu] = useState("")
  const [favorites, setFavorites] = useState<string[]>([])
  const [title, setTitle] = useState("")
  const input = useRef<HTMLInputElement>(null)
  const menuBar = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const lastRequest = useRef<number | undefined>(undefined)
  const current = history.entries[history.index]
  const query = searchQuery(current)
  const isHome = current === BROWSER_HOME
  const destination = isHome || query ? null : frameDestination(current, window.location.origin)
  const isFavorite = favorites.includes(current)
  const favoriteLabel = isFavorite ? "Remove from favorites" : "Add to favorites"
  const canBack = history.index > 0
  const canForward = history.index < history.entries.length - 1

  useEffect(() => {
    try {
      setFavorites(readFavorites(localStorage.getItem(bookmarkKey)))
    } catch { /* Browsing still works when storage is disabled. */ }
  }, [])

  useEffect(() => {
    onTitleChange(`${title || pageName(current)} — Internet Explorer`)
  }, [current, title, onTitleChange])

  const toggleFavorite = useCallback(() => {
    if (isHome || query) return
    const updated = isFavorite ? favorites.filter((url) => url !== current) : [current, ...favorites]
    setFavorites(updated)
    try {
      localStorage.setItem(bookmarkKey, JSON.stringify(updated))
    } catch { /* Keep favorites in memory for this session. */ }
  }, [current, favorites, isFavorite, isHome, query])

  const show = useCallback((next: string) => {
    setMenu("")
    setAddress(display(next))
    setTitle("")
    setError("")
    setLoading(next !== BROWSER_HOME && !searchQuery(next) && Boolean(frameDestination(next, window.location.origin).src))
    setReloadKey((key) => key + 1)
  }, [])

  const navigate = useCallback((value: string) => {
    try {
      const next = browserAddress(value, window.location.origin)
      setHistory((previous) => visitAddress(previous, next))
      show(next)
    } catch (cause) {
      setAddress(value)
      setError(cause instanceof Error ? cause.message : "Please enter a valid website address.")
      input.current?.focus()
    }
  }, [show])

  useEffect(() => {
    if (request && lastRequest.current !== request.id) {
      lastRequest.current = request.id
      navigate(request.address)
    }
  }, [request, navigate])

  const go = useCallback((index: number) => {
    if (index < 0 || index >= history.entries.length) return
    setHistory({ ...history, index })
    show(history.entries[index])
  }, [history, show])

  function focusAddress() {
    input.current?.focus()
    input.current?.select()
  }

  useEffect(() => {
    if (!active) {
      setMenu("")
      return
    }
    function key(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing) return
      if (event.key === "Escape") {
        setError("")
        setAddress(display(current))
        setMenu("")
        return
      }
      const modifier = event.ctrlKey || event.metaKey
      const letter = event.key.toLowerCase()
      if ((event.altKey && letter === "d") || (modifier && letter === "l") || event.key === "F6") focusAddress()
      else if (event.altKey && event.key === "ArrowLeft") go(history.index - 1)
      else if (event.altKey && event.key === "ArrowRight") go(history.index + 1)
      else if (event.altKey && event.key === "Home") navigate(BROWSER_HOME)
      else if (event.key === "F5" || (modifier && letter === "r")) show(current)
      else if (modifier && letter === "d") toggleFavorite()
      else return
      event.preventDefault()
    }
    function outside(event: PointerEvent) {
      if (!menuBar.current?.contains(event.target as Node)) setMenu("")
    }
    const doc = frame.current?.contentDocument
    document.addEventListener("keydown", key)
    doc?.addEventListener("keydown", key)
    if (menu) {
      document.addEventListener("pointerdown", outside)
      window.addEventListener("blur", close)
    }
    function close() { setMenu("") }
    return () => {
      document.removeEventListener("keydown", key)
      doc?.removeEventListener("keydown", key)
      document.removeEventListener("pointerdown", outside)
      window.removeEventListener("blur", close)
    }
  }, [active, menu, go, history.index, navigate, current, toggleFavorite, show, loading, reloadKey])

  function loaded(event: SyntheticEvent<HTMLIFrameElement>) {
    setLoading(false)
    // Only same-origin documents expose their title and links. Capture those
    // before Next routes them so Back/Forward stay inside the XP window.
    const doc = event.currentTarget.contentDocument
    if (!doc || doc.URL === "about:blank") return
    setTitle(doc.title)
    doc.addEventListener("click", (click) => {
      if (click.defaultPrevented || click.button !== 0 || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return
      const link = (click.target as Element)?.closest("a")
      if (!link?.href || link.hasAttribute("download") || link.target || !/^https?:/.test(link.href)) return
      click.preventDefault()
      click.stopPropagation()
      navigate(link.href)
    }, true)
  }

  const menus = {
    File: [
      { label: "Open address…", action: focusAddress },
      { label: "Close window", action: onClose },
    ],
    View: [
      { label: "Back", action: () => go(history.index - 1), disabled: !canBack },
      { label: "Forward", action: () => go(history.index + 1), disabled: !canForward },
      { label: "Refresh", action: () => show(current) },
      { label: "Home", action: () => navigate(BROWSER_HOME) },
    ],
    Favorites: [
      { label: favoriteLabel, action: toggleFavorite, disabled: !destination },
      ...favorites.map((url) => ({ label: pageName(url), action: () => navigate(url) })),
      ...quickLinks.map(({ url, title }) => ({ label: title, action: () => navigate(url) })),
    ],
    History: history.entries.map((url, index) => ({
      label: (index === history.index ? "✓ " : "") + pageName(url),
      action: () => go(index),
    })).reverse(),
  }

  return (
    <div className="internet-browser">
      <div className="xp-menubar" ref={menuBar}>
        {Object.entries(menus).map(([name, options]) => (
          <div className="menu-holder" key={name}>
            <button className={menu === name ? "menu-active" : ""} aria-expanded={menu === name}
              onClick={() => setMenu(menu === name ? "" : name)}>{name}</button>
            {menu === name && <div className="xp-dropdown">
              {options.map((item, index) => (
                <button key={index} title={item.label} disabled={"disabled" in item && item.disabled}
                  onClick={() => { setMenu(""); item.action() }}>{item.label}</button>
              ))}
            </div>}
          </div>
        ))}
        <div className="menubar-logo"><WindowsFlag /></div>
      </div>
      <div className="internet-toolbar" role="group" aria-label="Browser navigation">
        <button title="Back (Alt+Left)" aria-label="Back to previous address" disabled={!canBack} onClick={() => go(history.index - 1)}>
          <XpIcon name="back" size={24} /><span>Back</span>
        </button>
        <button title="Forward (Alt+Right)" aria-label="Forward to next address" disabled={!canForward} onClick={() => go(history.index + 1)}>
          <XpIcon name="back" size={24} className="internet-forward" />
        </button>
        <span className="toolbar-divider" />
        <button title="Refresh (F5)" aria-label="Refresh website" onClick={() => show(current)}>
          <span className="internet-refresh" aria-hidden="true">↻</span><span>Refresh</span>
        </button>
        <button title="Home (Alt+Home)" aria-label="Browser home" onClick={() => navigate(BROWSER_HOME)}>
          <XpIcon name="computer" size={24} /><span>Home</span>
        </button>
        <button title={favoriteLabel} aria-label={favoriteLabel} aria-pressed={isFavorite} disabled={!destination} onClick={toggleFavorite}>
          <span className="internet-star" aria-hidden="true">{isFavorite ? "★" : "☆"}</span><span>{isFavorite ? "Saved" : "Save"}</span>
        </button>
        {destination && (
          <a className="internet-external" href={current} target="_blank" rel="noopener noreferrer">
            Open in new tab <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
      <form className="xp-addressbar internet-addressbar" onSubmit={(event) => {
        event.preventDefault()
        navigate(address)
      }}>
        <label htmlFor="internet-address">Address</label>
        <div className="address-value">
          <XpIcon name={query ? "search" : "ie"} size={16} />
          <input
            ref={input} id="internet-address" aria-invalid={Boolean(error)}
            aria-describedby={error ? "internet-error" : undefined}
            value={address} onChange={(event) => { setAddress(event.target.value); setError("") }}
            onFocus={(event) => event.target.select()}
            placeholder="Search or enter a website"
            autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="go"
          />
        </div>
        <button type="submit"><span className="go-arrow" aria-hidden="true">➜</span>Go</button>
      </form>
      {error && <p id="internet-error" className="internet-error" role="alert">{error}</p>}
      <div className="internet-viewport" key={reloadKey}>
        {isHome ? <StartPage navigate={navigate} /> :
          query ? <SearchPage query={query} navigate={navigate} posts={posts} /> :
          destination?.src ? (
            <iframe
              ref={frame} src={destination.src} title={`Website: ${current}`}
              sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="no-referrer" onLoad={loaded}
            />
          ) : (
            <div className="internet-notice">
              <XpIcon name="ie" size={40} />
              <h2>{new URL(current).hostname}</h2>
              <p>{destination?.message}</p>
              <a className="xp-button" href={current} target="_blank" rel="noopener noreferrer">Continue to {new URL(current).hostname} ↗</a>
            </div>
          )}
      </div>
      <div className="xp-statusbar">
        <span role="status">
          {loading ? "Opening website…" : destination?.src && !current.startsWith(SITE + "/")
            ? "Blocked page? Use Open in new tab." : "Done"}
        </span>
        <span><XpIcon name="ie" size={14} />Internet</span>
        <i className="resize-grip" aria-hidden="true" />
      </div>
    </div>
  )
}
