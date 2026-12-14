import profile from "./resume-data.json"
import contributions from "./contributions.json"
import { walkthroughPath } from "./walkthroughs"

export const SITE = "https://whiteye.in"
export const currentJob = profile.experience[0]
export const profileTitle = `${profile.name} · ${currentJob.role} at ${currentJob.company}`
export const profileImage = {
  url: `${SITE}/opengraph-image?v=name`,
  width: 1200,
  height: 630,
  type: "image/png",
  alt: `${profile.name}, ${currentJob.role} at ${currentJob.company}. The name is cut in Roman capitals above a column of small tiles.`,
}
export const animatedProfileImage = {
  ...profileImage,
  url: `${SITE}/og.gif?v=name`,
  type: "image/gif",
}
export const profileDescription = `${profile.name}, ${currentJob.role} at ${currentJob.company}, builds Rust tools for AI agents and writes about storage, performance and the parts of software that break.`
export const mergedPRs = "https://github.com/search?q=author%3Amaskjelly+is%3Apr+is%3Amerged+-user%3Amaskjelly&type=pullrequests"
/** "Oct 2, 2026": the day the contribution counts were checked, as written in prose. */
export const contributionsChecked = new Date(contributions.checked).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
export const contributionSummary = `${contributions.totalMerged} merged pull requests across ${contributions.repositoryCount} external repositories as of ${contributionsChecked}, including 27 in termlens.`

type Source = { label: string; url: string }
type Question = { id: string; q: string; a: string; sources: Source[] }

const resume = { label: "Résumé", url: `${SITE}/resume` }
const achievements = { label: "Achievements", url: `${SITE}/#achievements` }
const now = { label: "What I’m doing now", url: `${SITE}/now` }
const github = { label: "GitHub", url: "https://github.com/maskjelly" }
const x = { label: "X", url: "https://x.com/aaryantwt" }
export const socialProfiles = [github.url, x.url]

function projectSource(name: string, field: "url" | "evidence" | "walkthrough" = "url"): Source {
  const url = field === "walkthrough" ? walkthroughPath(name) : profile.projects.find(project => project.name === name)?.[field]
  if (!url) throw new Error(`Missing ${field} for ${name}`)
  const labels = { url: name, evidence: `${name} benchmarks`, walkthrough: "Walkthrough" }
  return { label: labels[field], url: new URL(url, SITE).href }
}

// IDs are permanent links shared by the visible FAQ, JSON-LD and agent profiles.
export const faq: Question[] = [
  {
    id: "aaryan-singh",
    q: "Who is Aaryan Singh?",
    a: `${profile.intro} I’m the ${currentJob.role.toLowerCase()} at ${currentJob.company}. I build tools for AI agents and write about how software behaves under load.`,
    sources: [resume, github],
  },
  {
    id: "linkme",
    q: "What do you do at LinkMe?",
    a: "I joined LinkMe as its founding engineer in December 2026. I build the creator platform for consumers and businesses.",
    sources: [now, currentJob.url ? { label: currentJob.company, url: currentJob.url } : resume],
  },
  {
    id: "early-work",
    q: "What did you build at MailTime, FnBC and Extraordinary?",
    a: "I worked on email indexing, search and automation at MailTime while running FnBC, my software agency. I built web apps and AI agents for clients. At Extraordinary, I built search and a directory for people applying for O-1 visas.",
    sources: [resume, achievements],
  },
  {
    id: "location",
    q: "Where do you work from?",
    a: `I work remotely from ${profile.location}, on Indian Standard Time (UTC+5:30).`,
    sources: [now],
  },
  {
    id: "rust",
    q: "What have you built in Rust?",
    a: "I built instantKV for local agent memory, Morse to keep tasks running after a client disconnects, and rushort to shorten URLs. I also built Rove, a terminal assistant that streams its output as it works.",
    sources: ["instantKV", "Morse", "rushort", "Rove"].map(name => projectSource(name)),
  },
  {
    id: "agent-memory",
    q: "Does instantKV need a cloud service or a language model?",
    a: "No. I built instantKV in Rust to store and search agent memory locally. It uses BM25 for text search and can filter results by topic, tag or time. OpenCode can access it through MCP.",
    sources: [projectSource("instantKV"), projectSource("instantKV", "walkthrough")],
  },
  {
    id: "instantkv",
    q: "What does instantKV’s 95.13% score measure?",
    a: "Across 500 LongMemEval-S questions, instantKV retrieved 95.13% of the relevant source sessions in its top ten results (Recall@10). In a separate test, GPT-6 Luna answered 426 of 500 questions correctly using the retrieved sessions.",
    sources: [projectSource("instantKV", "evidence"), projectSource("instantKV")],
  },
  {
    id: "morse",
    q: "What happens when a Morse client disconnects?",
    a: "Morse keeps the agent running on the server. When you reconnect, you can replay the session and read the tool output you missed. I also tested recovery after restarting the container on a VPS.",
    sources: [projectSource("Morse"), projectSource("Morse", "walkthrough")],
  },
  {
    id: "rushort",
    q: "How fast is rushort?",
    a: "I measured a median of 1.34 million redirects per second on a four-vCPU VPS and a peak of 16.8 million on an M4 Pro. Both tests used HTTP pipelining over loopback, with the client and server on the same machine. Public HTTPS traffic takes a different path.",
    sources: [projectSource("rushort", "evidence"), { label: "M4 Pro results", url: `${SITE}/blog/16m-rps-rust-url-shortener` }, projectSource("rushort", "walkthrough")],
  },
  {
    id: "open-source",
    q: "Which open-source projects do you work on?",
    a: `${profile.oss} My contribution record includes ${contributionSummary}`,
    sources: [{ label: "Selected contributions", url: `${SITE}/resume#open-source` }, { label: "Merged pull requests", url: mergedPRs }],
  },
  {
    id: "rice",
    q: "What did you discover at Rice University?",
    a: "At 17, I found a SQL injection flaw on Rice University’s website and reported it responsibly.",
    sources: [achievements],
  },
  {
    id: "waterloo",
    q: "Did you graduate from Waterloo?",
    a: "No. I studied computer engineering at the University of Waterloo, hacked into its GPU cluster and dropped out to build software full time.",
    sources: [achievements, resume],
  },
  {
    id: "awards",
    q: "Which competitions did you place in?",
    a: "I won three National Math Olympiad silver medals between ages 15 and 17. I also placed second at IITM NexHack in 2023 and fourth in India at IPSC Web Development.",
    sources: [achievements],
  },
  {
    id: "referrush",
    q: "What did you work on at ReferRush?",
    a: "From February 2025 to September 2026, I worked on Shopify integrations, WhatsApp referrals and UPI payouts.",
    sources: [resume],
  },
  {
    id: "stack",
    q: "Which tools do you use?",
    a: "I work mainly with TypeScript, Rust, PostgreSQL and Cloudflare. I use Neovim, Ghostty and tmux on a MacBook Pro with a Keychron K1 mechanical keyboard.",
    sources: [{ label: "My setup", url: `${SITE}/uses` }],
  },
  {
    id: "contact",
    q: "How can I reach you?",
    a: `Email me at ${profile.email}. I’m maskjelly on GitHub and @aaryantwt on X.`,
    sources: [{ label: "Leave a message", url: `${SITE}/contact` }, github, x],
  },
]
