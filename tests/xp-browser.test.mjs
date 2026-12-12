import { test } from "bun:test"
import assert from "node:assert/strict"
import {
  BROWSER_HOME,
  browserAddress,
  frameDestination,
  readFavorites,
  searchQuery,
  normalizeWebAddress,
  visitAddress,
} from "../lib/xp-browser.ts"

test("website addresses accept domains, paths, queries, and HTTP(S)", () => {
  assert.equal(
    normalizeWebAddress(
      "  en.wikipedia.org/wiki/Rust_(programming_language)  "
    ),
    "https://en.wikipedia.org/wiki/Rust_(programming_language)"
  )
  assert.equal(
    normalizeWebAddress("//example.org/?q=hello world#section"),
    "https://example.org/?q=hello%20world#section"
  )
  assert.equal(normalizeWebAddress("http://example.org"), "http://example.org/")
  assert.equal(normalizeWebAddress(BROWSER_HOME), BROWSER_HOME)
})

test("executable schemes, local files, credentials, and malformed addresses are rejected", () => {
  for (const input of [
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "file:///etc/passwd",
    "vbscript:msgbox(1)",
    "ftp://example.org",
    "https://user:password@example.org",
    "https://",
    "",
    "not a website",
  ]) {
    assert.throws(() => normalizeWebAddress(input), undefined, input)
  }
})

test("visiting after going back discards forward history without mutating the old history", () => {
  const first = { entries: [BROWSER_HOME], index: 0 }
  const second = visitAddress(first, "https://example.org/")
  const third = visitAddress(second, "https://en.wikipedia.org/")
  const branched = visitAddress(
    { ...third, index: 1 },
    "https://doc.rust-lang.org/book/"
  )
  assert.deepEqual(first, { entries: [BROWSER_HOME], index: 0 })
  assert.deepEqual(branched, {
    entries: [
      BROWSER_HOME,
      "https://example.org/",
      "https://doc.rust-lang.org/book/",
    ],
    index: 2,
  })
  assert.equal(visitAddress(branched, branched.entries[2]), branched)
})

const origin = "http://localhost:3000"

test("the address bar recognizes domains, ports and plain-text searches", () => {
  assert.equal(browserAddress("example.com:8443/path", origin), "https://example.com:8443/path")
  assert.equal(browserAddress("localhost:3001/", origin), "https://localhost:3001/")
  assert.equal(browserAddress("//example.org/?q=hello world", origin), "https://example.org/?q=hello%20world")
  for (const term of ["Rust", "rust url shortener", "C++ & C#", "what is whiteye.in?"]) {
    const address = browserAddress(term, origin)
    assert.equal(searchQuery(address), term)
    assert.throws(() => frameDestination(address, origin))
  }
  for (const invalid of ["javascript:void(0)", "file:///test", "https://me:secret@example.org", "https://", ""]) {
    assert.throws(() => browserAddress(invalid, origin))
  }
})

test("local links stay on the current deployment and XP essays use their canonical pages", () => {
  for (const link of ["/blog", "https://whiteye.in/blog", origin + "/blog", "/xp/blog"]) {
    const address = browserAddress(link, origin)
    assert.equal(address, "https://whiteye.in/blog")
    assert.equal(frameDestination(address, origin).src, origin + "/blog")
  }
  const post = browserAddress("/xp/blog/example?q=one#results", origin)
  assert.equal(frameDestination(post, origin).src, origin + "/blog/example?q=one#results")
  const foreign = "https://whiteye.in.example.org/blog"
  assert.equal(frameDestination(foreign, origin).src, foreign)
})

test("a recursive desktop, known blocked site or mixed content gets a new-tab fallback", () => {
  for (const address of ["https://whiteye.in/xp#home", "https://www.google.com/", "https://github.com/maskjelly", "http://example.org"]) {
    const destination = frameDestination(address, "https://whiteye.in")
    assert.ok(destination.message)
    assert.equal(destination.src, undefined)
  }
  assert.equal(frameDestination("https://en.wikipedia.org/wiki/Windows_XP", origin).src, "https://en.wikipedia.org/wiki/Windows_XP")
})

test("stored favorites are validated and never used as raw iframe addresses", () => {
  const valid = "https://example.org/"
  for (const invalid of [null, "{}", "not JSON", "42"]) assert.deepEqual(readFavorites(invalid), [])
  const data = JSON.stringify([valid, BROWSER_HOME, 1, "javascript:void(0)", "https://user:pw@example.org/", valid])
  assert.deepEqual(readFavorites(data), [valid])
})
