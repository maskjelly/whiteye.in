// Editorial copy for the catalogue at /projects and its notes, including results and known test conditions.
// The figures come from resume-data.json, lib/walkthroughs.ts, the rushort essay and the plain corners page;
// the wording written for the redesign is collected here so it can be reviewed in one place.
import { projectItems } from "./project-items"
import profile from "./resume-data.json"

export type Measure = {
  /** The result itself: a number with its unit, or "Verified" for a test with no number. */
  figure: string
  what: string
  /** Hardware, load and scope, in that order where they apply. */
  conditions: string[]
  /** Where the figure is published. */
  source?: { label: string; href: string; date?: string }
}

type Notes = {
  kind: string
  /** Only where the résumé's stack line is missing or mixes the kind into it. */
  stack?: string
  status?: string
  /** Shown in the project notes. */
  confidence?: string
  measured?: Measure[]
  /** A caveat that applies to every figure above it. */
  caveat?: string
}

const evidence = (name: string) => profile.projects.find(p => p.name === name)?.evidence ?? ""
const essay = { label: "Essay", href: "/blog/16m-rps-rust-url-shortener", date: "2026-09-14" }

const notes: Record<string, Notes> = {
  instantKV: {
    kind: "Agent memory",
    status: "Source MVP",
    confidence: "Benchmarked",
    measured: [
      {
        figure: "95.13%",
        what: "Recall@10: relevant sessions found in the first ten results",
        conditions: ["LongMemEval-S", "All 500 questions", "BM25, no model calls"],
        source: { label: "Benchmark report", href: evidence("instantKV") },
      },
      {
        figure: "85.20%",
        what: "Answers correct, 426 of 500",
        conditions: ["LongMemEval-S", "GPT-6 Luna as reader and judge", "A model variant, not official leaderboard parity"],
        source: { label: "Benchmark report", href: evidence("instantKV") },
      },
      {
        figure: "14.34 MiB",
        what: "Server memory, sampled",
        conditions: ["M4 Pro"],
      },
    ],
  },
  Morse: {
    kind: "Agent runtime",
    stack: "Rust",
    confidence: "Recovery tested",
    measured: [
      { figure: "Verified", what: "Session recovery after a container restart", conditions: ["VPS"] },
    ],
  },
  rushort: {
    kind: "URL shortener",
    confidence: "Benchmarked on loopback",
    measured: [
      {
        figure: "1.34M",
        what: "Redirects per second, pipelined",
        conditions: ["Four-vCPU VPS", "Loopback", "32 connections, pipeline depth 512", "Median of three eight-second runs", "Zero errors"],
        source: { label: "Report", href: evidence("rushort"), date: "2026-09-30" },
      },
      {
        figure: "34,423",
        what: "Redirects per second, one request at a time",
        conditions: ["The same VPS", "Loopback", "64 connections, no pipelining"],
        source: { label: "Report", href: evidence("rushort"), date: "2026-09-30" },
      },
      {
        figure: "16.8M",
        what: "Redirects per second, peak",
        conditions: ["M4 Pro", "Loopback", "32 connections, 128 requests per batch"],
        source: essay,
      },
    ],
    caveat: "The load generator and the server shared a machine. These are controlled local measurements, not public HTTPS capacity.",
  },
  TiVM: { kind: "Desktop testing", stack: "Python" },
  FireScope: {
    kind: "SDK and CLI",
    stack: "TypeScript, Firebase",
    measured: [
      { figure: "Verified", what: "HTTP, Hosting, callable functions and Firestore triggers", conditions: ["Firebase emulators"] },
    ],
  },
  Rove: { kind: "Terminal assistant", stack: "Rust" },
  "plain corners": {
    kind: "Mac app",
    stack: "Swift",
    status: "Working preview",
    measured: [
      { figure: "403 KB", what: "The binary", conditions: ["Universal, arm64 and x86_64", "Under 500 lines of Swift, tests included", "No dependencies"] },
    ],
  },
  comuse: { kind: "MCP tools" },
}

/** The catalogue: every project in lib/project-items, numbered in that order, with its résumé entry and notes. */
export const works = projectItems.map((item, i) => {
  const note = notes[item.title]
  if (!note) throw new Error(`No catalogue notes for ${item.title}`)
  const project = profile.projects.find(p => p.name === item.title)
  return { ...item, ...note, number: i + 1, id: item.title.replaceAll(" ", "-"), stack: note.stack ?? project?.stack, project }
})

export type Work = typeof works[number]

export const work = (name: string) => {
  const entry = works.find(w => w.title === name)
  if (!entry) throw new Error(`No work called ${name}`)
  return entry
}
