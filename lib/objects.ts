import contributions from "./contributions.json"
import { posts } from "./posts"
import { currentJob, SITE } from "./profile"
import { projectItems } from "./project-items"
import profile from "./resume-data.json"

/** Where the object sits on its page. */
export type Layout = "right" | "left" | "top" | "close" | "site"
/** The image is a path in public without its extension: .webp is full size and .jpg is small. */
export type Preview = { title: string; text: string; image?: string }

const objectImage = (name: string) => `/objects/${name}`
const siteImage = (name: string) => `/sites/${name}`

export const slugOf = (name: string) => name.toLowerCase().replaceAll(" ", "-")
export const projectPath = (name: string) => `/projects/${slugOf(name)}`
export const contributionPath = (name: string) => `/open-source/${slugOf(name)}`

type ProjectPage = { layout: Layout; tint: string; headline?: string; paragraphs?: string[] }

// instantKV, rushort and Morse take their text from walkthroughs.ts.
const projectPages: Record<string, ProjectPage> = {
  FormPakka: {
    layout: "left", tint: "#b4c6f2", headline: "The form, made ready",
    paragraphs: [
      "FormPakka matches people in India with government jobs and helps them apply to every one they qualify for, in English or Hindi. You upload a CV or pick your education, verify your phone number, and it shows your matches, with a few new picks each day.",
      "It checks each notice’s rules for education, age, experience and location against your answers. Then an AI model ranks the posts you’re eligible for by how well they fit your subject, skills and preferences. Each job shows its deadline, fee rules and full requirements, and FormPakka gets the application ready. For some it sends the application by email once you approve it.",
      "You keep control of the official portal, the fees and the final submission. It’s a private service, not a government website.",
    ],
  },
  Quillsign: {
    layout: "right", tint: "#c9c0f0", headline: "Sign without uploading",
    paragraphs: [
      "Quillsign is open-source electronic signatures. Open a PDF, draw, type or photograph your signature, place it and download. The document never leaves your browser.",
      "To collect signatures from other people, you send an envelope. Signers sign from an emailed link without an account, and everyone gets the completed PDF with a certificate.",
      "Every event goes into a hash-chained audit trail that anyone can verify. The whole signing product is AGPL. Team features are commercial.",
    ],
  },
  fleetbox: {
    layout: "top", tint: "#a7d6e8", headline: "Six agents, one machine",
    paragraphs: [
      "One AI coding agent is easy to run. Six on one machine freeze it: two typechecks start together, agents edit the same checkout, and a test run kills the database.",
      "fleetbox gives every task its own git worktree and puts big checks in a queue, each in its own memory-capped box. When something is killed, it explains why, so agents stop retrying the same crash.",
      "Fresh reviewer agents read the finished diff blind, each through one lens. It’s plain bash on git and Linux cgroups, with no daemon or account.",
    ],
  },
  "X Polish": {
    layout: "close", tint: "#bccbe6", headline: "What X already knows",
    paragraphs: [
      "X Polish is a free browser extension that makes x.com cleaner and shows things X knows but doesn’t display.",
      "Rings show who follows you and whom you follow. Young accounts and likely bots get a tag, and a small meter shows when a post is taking off or getting ratioed. Any post becomes a clean image in one click.",
      "It has no account, server or tracking. Everything runs in your browser.",
    ],
  },
  instantKV: { layout: "right", tint: "#a9c1ff" },
  Morse: { layout: "top", tint: "#a5dde6" },
  rushort: { layout: "left", tint: "#b9bfff" },
  TiVM: {
    layout: "close", tint: "#d2c3f5", headline: "Tests that use the screen",
    paragraphs: [
      "TiVM runs UI tests in a disposable Linux desktop. You write the task in plain words, and a model works through it on screen.",
      "It reads the accessible controls and takes screenshots, and the model picks each action from those. Every run keeps its verdict, screenshots, video and step history, so you can see where something went wrong. A flow that passed can be replayed.",
      "It’s a prototype for local use and trusted repositories. Someone should still review its results.",
    ],
  },
  FireScope: {
    layout: "right", tint: "#a5cdf7", headline: "Firebase with less glue",
    paragraphs: [
      "FireScope is a small framework for Firebase apps. You put one function in each file, and it finds them for you.",
      "The Firebase configuration and the deployable Functions package come from a single config file. The admin SDK is typed, environment files load in a fixed order, and the local emulators rebuild when you save.",
      "It stays thin on purpose. You still write ordinary Firebase Functions and can use the underlying SDK at any time.",
    ],
  },
  Rove: {
    layout: "left", tint: "#a8dfcf", headline: "Watch the assistant work",
    paragraphs: [
      "Rove is an AI assistant for the terminal. You ask for something, and it can run commands on your server to find out.",
      "Answers appear as they’re written, and you see each command next to its result. A second terminal can follow the same activity live, including messages, commands and token totals.",
      "The server is written in Rust. Commands have timeouts, and the activity feed needs a token.",
    ],
  },
  "plain corners": {
    layout: "close", tint: "#c3cee3", headline: "Choose your own corners",
    paragraphs: [
      "Recent versions of macOS give many windows large rounded corners, with no setting to change them. Plain Corners is a small Mac app that lets you pick the radius.",
      "It edits two preference keys and quits. Apps pick up the new value when they next open, and one click restores the originals.",
      "The preferences are undocumented, so some apps ignore them and Apple could remove them. This is a preview version.",
    ],
  },
  comuse: {
    layout: "top", tint: "#dcc6ee", headline: "Look, act, look again",
    paragraphs: [
      "comuse lets any model use desktop apps through MCP, starting with OpenCode.",
      "The agent takes a screenshot and reads the accessibility tree, acts on an element, then looks again to check what changed. Working from the tree means it doesn’t have to guess where to click from pixels alone.",
      "The native layer is an existing open-source project, open-computer-use. comuse pins its version, connects it to OpenCode, and adds instructions for the agent, a health check and safety rules.",
    ],
  },
}

export const projects = projectItems.map(item => {
  const record = profile.projects.find(p => p.name === item.title)
  const page = projectPages[item.title]
  if (!page) throw new Error(`Missing page for ${item.title}`)
  const slug = slugOf(item.title)
  return { ...item, ...page, record, slug, image: objectImage(slug), path: projectPath(item.title) }
})

// What each project is. The pull requests come from contributions.json.
const contributionPages: Record<string, { about: string; site?: string }> = {
  Atuin: { about: "Atuin makes shell history searchable and syncs it between machines.", site: "https://atuin.sh" },
  "ast-grep": { about: "ast-grep searches, lints and rewrites code by its structure. It’s written in Rust.", site: "https://ast-grep.github.io" },
  "git-cliff": { about: "git-cliff writes changelogs from Git history.", site: "https://git-cliff.org" },
  "Podman Desktop": { about: "Podman Desktop is an app for working with containers and Kubernetes.", site: "https://podman-desktop.io" },
  WebTUI: { about: "WebTUI is a CSS library that makes web pages look like terminal interfaces.", site: "https://webtui.ironclad.sh" },
  Nimbus: { about: "Nimbus is an open-source file storage app." },
  iamb: { about: "iamb is a Matrix chat client with Vim keys.", site: "https://iamb.chat" },
  dial9: { about: "dial9 is a profiler for Rust services in production." },
}

export const openSource = contributions.repositories.map(repo => {
  const page = contributionPages[repo.displayName]
  if (!page) throw new Error(`Missing page for ${repo.displayName}`)
  const slug = slugOf(repo.displayName)
  return { ...repo, ...page, slug, image: siteImage(slug), path: contributionPath(repo.displayName) }
})

const essayObjects: Record<string, string> = {
  "16m-rps-rust-url-shortener": "rushort",
  "polynomials-at-the-speed-of-silicon": "polynomials",
  "your-storage-is-lying-to-you": "storage",
  "byzantine-fault-tolerance-when-nodes-lie": "byzantine",
  "the-consensus-problem-and-why-raft-exists": "consensus",
  "memory-ordering-is-not-what-you-think": "ordering",
  "the-log-is-the-database": "log",
  "the-network-is-not-a-wire": "network",
}

/** Previews by link target. Internal links use their path. */
export function previews(): Record<string, Preview> {
  const map: Record<string, Preview> = {
    [currentJob.url!]: { title: currentJob.company, text: "The social operating system for creators.", image: siteImage("linkme") },
    "https://referrush.com": { title: "ReferRush", text: "Shopify integrations, WhatsApp referrals and UPI payouts.", image: siteImage("referrush") },
    "https://extraordinary.com": { title: "Extraordinary", text: "US visa services for founders, engineers and researchers.", image: siteImage("extraordinary") },
    [`mailto:${profile.email}`]: { title: "Email", text: profile.email },
    "https://github.com/maskjelly": { title: "GitHub", text: "My code, as maskjelly." },
    "https://x.com/aaryantwt": { title: "X", text: "@aaryantwt" },
    "/": { title: profile.name, text: "The homepage." },
    "/resume": { title: "Résumé", text: "Work, projects, open source and a PDF." },
    "/projects": { title: "Projects", text: `${projects.length} of my own, and the open source I’ve worked on.` },
    "/about": { title: "About", text: "The longer story, and answers to common questions." },
    "/blog": { title: "Writing", text: `${posts.length} essays on what breaks, and why.` },
    "/now": { title: "Now", text: "What I’m working on." },
    "/uses": { title: "Uses", text: "My hardware and tools." },
    "/contact": { title: "Contact", text: "Send me a message." },
    "/telemetry": { title: "Telemetry", text: "Live traffic and host charts for rushort.", image: objectImage("rushort") },
    "/plain-corners": { title: "Plain Corners", text: "Download the Mac app and see how it works.", image: objectImage("plain-corners") },
  }
  for (const { title, description, href, record, slug, path } of projects) {
    const preview = { title, text: description, image: objectImage(slug) }
    map[path] = preview
    if (!href.startsWith("/")) map[href] = preview
    if (record) map[record.url] = preview
    if (record?.demo) map[record.demo.replace(SITE, "")] ??= { ...preview, title: `${title} website` }
    if (record?.evidence) map[record.evidence] = { title: `${title} benchmarks`, text: "How it was measured, with the full results.", image: objectImage(slug) }
  }
  for (const { displayName: title, about, url, mergedUrl, prs, image, site, path } of openSource) {
    if (site) map[site] = { title, text: about, image }
    map[path] = map[url] = { title, text: about, image }
    map[mergedUrl] = { title: `${title} pull requests`, text: "Everything of mine that was merged.", image }
    for (const pr of prs) map[pr.url] = { title: `${title} #${pr.url.split("/").pop()}`, text: pr.title, image }
  }
  for (const post of posts) {
    map[`/blog/${post.slug}`] = { title: post.title, text: post.description, image: objectImage(essayObjects[post.slug]) }
  }
  return map
}
