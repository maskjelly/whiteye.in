// Run against the local production build, without a browser or client-side rendering.
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"

const origin = process.argv[2] ?? "http://localhost:3000"
const site = "https://whiteye.in"
const data = JSON.parse(await readFile(new URL("../lib/resume-data.json", import.meta.url)))
const contributions = JSON.parse(await readFile(new URL("../lib/contributions.json", import.meta.url)))
const current = data.experience[0]
assert.match(current.period, /present/i)

async function request(path, init) {
  const res = await fetch(new URL(path, origin), init)
  assert.equal(res.status, 200, `${path}: ${res.status}`)
  assert.doesNotMatch(res.headers.get("x-robots-tag") ?? "", /noindex/i)
  return res
}

function graph(html) {
  return [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
    .flatMap(match => {
      const value = JSON.parse(match[1])
      return value["@graph"] ?? [value]
    })
}

function visible(html) {
  return html.replace(/<(script|style)\b[^>]*>.*?<\/\1>/gs, "").replace(/<[^>]*>/g, "")
    .replaceAll("&#x27;", "'").replaceAll("&amp;", "&").replace(/\s+/g, " ")
}

const robots = await (await request("/robots.txt")).text()
const sitemap = await (await request("/sitemap.xml")).text()
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
const essays = locations.map(url => new URL(url).pathname).filter(path => path.startsWith("/blog/"))
assert.ok(essays.length > 0)
const biography = [current.company, data.location, "University of Waterloo", "Keychron K1", "MailTime", "FnBC", "Extraordinary"]
// The homepage lists the first three essays, projects and repositories, then links to each full list.
const shown = 3
for (const agent of ["Googlebot", "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"]) {
  const rule = robots.split(/\n\n/).find(block => block.includes(`User-Agent: ${agent}\n`)) ?? robots.split(/\n\n/)[0]
  assert.match(rule, /Allow: \/\n/)
  assert.match(rule, /Allow: \/api\/inbox\n/)
  assert.match(rule, /Disallow: \/inbox(?:\n|$)/)
  const home = await (await request("/", { headers: { "User-Agent": agent } })).text()
  assert.ok(home.includes('href="https://whiteye.in/profile.json"'))
  // Readers should be able to learn about Aaryan without opening any disclosures.
  const body = home.split("<body")[1].replace(/<details\b[^>]*>.*?<\/details>/gs, "")
  const text = visible(body)
  for (const term of [`${data.name}.`, `at ${current.company}. Systems, storage and agents.`, ...biography, "At 17", "Rice University", "GPU cluster", "ReferRush", "1.34M redirects/s", "16.8M on my M4 Pro", "95.13%", ...data.awards,
    "instantKV", "Morse", "rushort", ...contributions.repositories.slice(0, shown).map(r => r.displayName),
    `All ${essays.length} essays`, "projects →", `All ${contributions.totalMerged} merged pull requests`]) {
    assert.ok(text.includes(term), `${agent} homepage missing ${term}`)
  }
  for (const href of ["/now", "/blog", "/projects", "/resume#open-source", ...essays.slice(0, shown), ...data.projects.filter(p => ["rushort", "instantKV"].includes(p.name)).map(p => p.evidence), `mailto:${data.email}`, ...contributions.repositories.slice(0, shown).map(r => r.mergedUrl)]) {
    assert.ok(body.includes(`href="${href}"`), `${agent} homepage missing link to ${href}`)
  }
}

assert.equal(new Set(locations).size, locations.length)
for (const path of ["", "/about", "/projects", "/resume", "/blog", "/contact", "/now", "/uses", "/telemetry"]) {
  assert.ok(locations.includes(site + path), `Missing from sitemap: ${site + path}`)
}
assert.ok(locations.every(url => new URL(url).origin === site && !url.endsWith(".md")))
// Removed pages redirect permanently, and none of them is still listed.
for (const [from, to] of [["/play", "/"], ["/oracle", "/"], ["/xp", "/"], ["/xp/blog", "/blog"], ["/xp" + essays[0], essays[0]]]) {
  const res = await fetch(new URL(from, origin), { redirect: "manual" })
  assert.equal(res.status, 308, from)
  assert.equal(new URL(res.headers.get("location"), origin).pathname, to, from)
  assert.ok(!locations.includes(site + from), from)
}
const markdown = new Map()
const profile = await (await request("/profile.json")).json()
assert.equal(profile.person.worksFor.name, current.company)
assert.equal(profile.person.jobTitle, current.role)
assert.equal(profile.updated, data.updated)
const { "@context": context, ...expectedPerson } = profile.person
assert.equal(context, "https://schema.org")
const walkthroughs = profile.projects.filter(p => p.walkthrough)
assert.deepEqual(walkthroughs.map(p => p.name).sort(), ["Morse", "instantKV", "rushort"])
for (const p of walkthroughs) assert.ok(locations.includes(p.walkthrough), p.walkthrough)
let sections = 0, citations = 0
const images = new Set()
for (const canonical of locations) {
  const path = new URL(canonical).pathname
  const html = await (await request(path, { headers: { "User-Agent": "Googlebot" } })).text()
  assert.ok(html.includes(`rel="canonical" href="${canonical}"`), path)
  assert.doesNotMatch(html, /name="robots" content="[^"]*noindex/)
  assert.match(html, /<h1[ >]/, path)
  const meta = Object.fromEntries(
    [...html.split("</head>", 1)[0].matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)"/g)]
      .map(([, name, value]) => [name, value])
  )
  assert.equal(meta["og:url"], canonical, path)
  const og = meta["og:image"]
  assert.ok(og?.startsWith(site + "/"), path)
  assert.ok(meta["og:image:alt"]?.trim(), path)
  assert.equal(meta["og:image:width"], "1200", path)
  assert.equal(meta["og:image:height"], "630", path)
  assert.equal(meta["twitter:image"], og, path)
  assert.equal(meta["twitter:image:alt"], meta["og:image:alt"], path)
  if (path === "/") {
    assert.equal(meta["twitter:player"], site + "/card")
    const previews = [...html.matchAll(/property="og:image" content="([^"]+)"/g)].map(m => m[1])
    assert.equal(previews.length, 2)
    const [animated, poster] = previews
    assert.ok(animated.startsWith(site + "/og.gif?"))
    assert.equal(poster, meta["twitter:image"])
    images.add(animated)
    const response = await request("/card")
    assert.match(response.headers.get("content-security-policy") ?? "", /https:\/\/x\.com/)
    assert.equal(response.headers.get("x-frame-options"), null)
    const player = await response.text()
    assert.ok(player.includes(poster.slice(site.length)) && player.includes(current.company))
    assert.ok(player.includes(animated.slice(site.length)))
  }
  images.add(og)
  const nodes = graph(html)
  if (["/", "/about", "/resume", "/projects"].includes(path)) {
    assert.deepEqual(nodes.find(n => n["@type"] === "Person"), expectedPerson)
  }
  if (path === "/contact") assert.ok(visible(html.split("<body")[1]).includes("Contact."), "/contact title")
  if (path === "/about") {
    const story = visible(html.split("<details")[0])
    for (const term of biography) assert.ok(story.includes(term), `About story missing ${term}`)
    const questions = nodes.find(n => n["@type"] === "FAQPage").mainEntity
    assert.equal(questions.length, profile.faq.length)
    for (const { id, q, a, sources, url } of profile.faq) {
      const node = questions.find(entry => entry.url === url)
      assert.equal(node.name, q)
      assert.equal(node.acceptedAnswer.text, a)
      assert.deepEqual(node.acceptedAnswer.citation, sources.map(source => source.url))
      const details = html.split(`<li id="${id}"`)[1]?.split("</li>")[0]
      assert.ok(details && visible(details).includes(q) && visible(details).includes(a), q)
      const links = [...details.matchAll(/href="([^"]+)"/g)].map(m => new URL(m[1].replaceAll("&amp;", "&"), canonical).href)
      for (const source of sources) assert.ok(links.includes(new URL(source.url).href), source.url)
      assert.ok(links.includes(url))
    }
  }
  if (path === "/projects") {
    const entries = nodes.find(n => n["@type"] === "ItemList").itemListElement
    assert.deepEqual(entries.map(e => e.item["@id"]), profile.projects.map(p => p.page))
    for (const p of profile.projects) assert.ok(html.includes(`id="${new URL(p.page).hash.slice(1)}"`), p.name)
    assert.ok(visible(html).includes("Projects.") && !/Works|Catalogue/.test(visible(html.split("<body")[1])), "/projects naming")
  }
  if (path === "/" || path === "/projects") {
    for (const p of walkthroughs) assert.ok(html.includes(`href="${new URL(p.walkthrough).pathname}"`), p.walkthrough)
  }
  if (path.startsWith("/projects/")) {
    const project = walkthroughs.find(p => p.walkthrough === canonical)
    const software = nodes.find(n => n["@type"] === "SoftwareSourceCode")
    const page = nodes.find(n => n["@type"] === "WebPage")
    assert.equal(page.mainEntity["@id"], project.page)
    assert.equal(software.mainEntityOfPage["@id"], page["@id"])
    assert.equal(software.codeRepository, project.url)
    for (const source of page.citation) assert.ok(html.includes(`href="${source}"`), source)
    assert.ok(html.includes('id="results"') && visible(html).includes(data.name), path)
  }
  if (path.startsWith("/blog/")) {
    const article = nodes.find(n => [n["@type"]].flat().includes("TechArticle"))
    assert.equal(article.author.name, data.name)
    assert.equal(article.author["@id"], profile.person["@id"])
    assert.ok(article.abstract?.length, path)
    assert.ok(article.citation?.length, path)
    const refs = html.split('class="references"')[1]?.split("</section>")[0] ?? ""
    const sources = [...refs.matchAll(/href="([^"]+)"/g)].map(m => new URL(m[1].replaceAll("&amp;", "&"), canonical).href)
    for (const citation of article.citation) assert.ok(sources.includes(citation), citation)
    const anchors = [...html.matchAll(/<h2[^>]* id="([^"]+)"/g)].map(m => canonical + "#" + m[1])
    assert.deepEqual(anchors, article.hasPart.map(section => section.url))
    for (const anchor of anchors) assert.ok(html.includes(`href="${new URL(anchor).hash}"`), anchor)
    sections += anchors.length
    citations += article.citation.length
    assert.equal(article.image, og)
    const post = profile.writing.find(p => p.url === canonical)
    assert.equal(article.datePublished, post.published)
    assert.equal(article.dateModified, post.updated)
    assert.equal(article.encoding.contentUrl, post.markdown)
    assert.ok(html.includes(`href="${post.markdown}"`))
    const response = await request(new URL(post.markdown).pathname)
    assert.match(response.headers.get("content-type"), /^text\/markdown/)
    // Arrival can append a second Link value advertising the agent introduction.
    const canonicalLinks = [...(response.headers.get("link") ?? "").matchAll(/<([^>]+)>;\s*rel="canonical"/gi)]
    assert.deepEqual(canonicalLinks.map(link => link[1]), [canonical])
    const body = await response.text()
    assert.ok(body.startsWith(`# ${post.title}\n`) && body.includes(canonical))
    assert.ok(body.includes("## references"))
    assert.doesNotMatch(body, /\[object Object\]|<script/i)
    assert.equal((body.match(/^## /gm) ?? []).length, (html.match(/<h2[ >]/g) ?? []).length, path)
    markdown.set(post.markdown, body)
  }
}
for (const image of images) {
  const res = await request(image.slice(site.length))
  if (new URL(image).pathname.endsWith(".gif")) {
    assert.match(res.headers.get("content-type"), /^image\/gif/)
    const gif = Buffer.from(await res.arrayBuffer())
    assert.equal(gif.subarray(0, 6).toString(), "GIF89a")
    assert.deepEqual([gif.readUInt16LE(6), gif.readUInt16LE(8)], [1200, 630])
    assert.ok(gif.includes("NETSCAPE2.0") && gif.length < 5_000_000, image)
    continue
  }
  assert.match(res.headers.get("content-type"), /^image\/png/)
  const png = Buffer.from(await res.arrayBuffer())
  assert.equal(png.subarray(1, 4).toString(), "PNG", image)
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], image)
}

const [guide, full, resume] = await Promise.all(["/llms.txt", "/llms-full.txt", "/resume.txt"].map(async path => {
  const text = await (await request(path)).text()
  for (const term of [current.company, "ReferRush", "instantKV", "rushort", "Waterloo", "Atuin"]) {
    assert.ok(text.includes(term), `${path} missing ${term}`)
  }
  return text
}))
assert.ok(guide.includes("/mcp") && guide.includes("/profile.json") && full.includes("/profile.json"))
for (const { url, a, sources } of profile.faq) {
  assert.ok(guide.includes(url) && full.includes(url) && full.includes(a), url)
  for (const source of sources) assert.ok(full.includes(source.url), source.url)
}
for (const project of walkthroughs) {
  assert.ok(guide.includes(project.walkthrough) && full.includes(project.walkthrough), project.name)
}
async function rpc(method, params = {}) {
  const response = await request("/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  })
  return response.json()
}

assert.equal((await rpc("tools/call", { name: "get_profile", arguments: {} })).result.content[0].text, resume)
assert.ok((await rpc("initialize", { protocolVersion: "2025-06-18" })).result.capabilities.resources)
const { tools } = (await rpc("tools/list")).result
assert.deepEqual(tools.find(t => t.name === "get_answer").inputSchema.properties.id.enum, profile.faq.map(answer => answer.id))
const question = profile.faq.find(item => item.id === "linkme")
const answer = (await rpc("tools/call", { name: "get_answer", arguments: { id: question.id } })).result
assert.deepEqual(answer.structuredContent, { author: data.name, profileUpdated: data.updated, ...question })
assert.deepEqual(JSON.parse(answer.content[0].text), answer.structuredContent)
assert.equal((await rpc("tools/call", { name: "get_answer", arguments: { id: "missing" } })).error.code, -32602)
const { resources } = (await rpc("resources/list")).result
const expected = new Map([[`${site}/profile.json`, JSON.stringify(profile)], [`${site}/resume.txt`, resume], ...markdown])
assert.equal(markdown.size, profile.writing.length)
assert.deepEqual(resources.map(r => r.uri).sort(), [...expected.keys()].sort())
for (const { uri, mimeType } of resources) {
  const { contents } = (await rpc("resources/read", { uri })).result
  assert.deepEqual(contents, [{ uri, mimeType, text: expected.get(uri) }])
}
assert.equal((await rpc("resources/read", { uri: `${site}/inbox` })).error.code, -32002)

const rss = await (await request("/feed.xml")).text()
assert.match(rss, /<rss/)
for (const uri of markdown.keys()) assert.ok(rss.includes(uri) && guide.includes(uri) && full.includes(uri), uri)
console.log(`Verified 4 crawler requests, ${locations.length} sitemap URLs, ${profile.faq.length} sourced answers, ${walkthroughs.length} walkthroughs, ${sections} essay sections, ${citations} citations, ${markdown.size} Markdown essays, ${images.size} social images, RSS, profile JSON, plain text and ${resources.length} MCP resources.`)
