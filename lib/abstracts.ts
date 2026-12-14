// Editorial copy for the homepage and the essay index: the numbered corpus, the employers,
// the theses and the open questions. Facts come from resume-data.json and each post's own metadata;
// the wording written for the redesign is collected here so it can be reviewed in one place.
import { toIso } from "./dates"
import { posts } from "./posts"
import profile from "./resume-data.json"

// Assign the next unused number even for a backdated essay. Never renumber a published entry.
const essayNumbers: Record<string, number> = {
  "the-network-is-not-a-wire": 1,
  "the-log-is-the-database": 2,
  "memory-ordering-is-not-what-you-think": 3,
  "the-consensus-problem-and-why-raft-exists": 4,
  "byzantine-fault-tolerance-when-nodes-lie": 5,
  "your-storage-is-lying-to-you": 6,
  "polynomials-at-the-speed-of-silicon": 7,
  "16m-rps-rust-url-shortener": 8,
}

/** Keep the display order in lib/posts independent of the permanent essay numbers. */
export const corpus = posts.map(post => {
  const number = essayNumbers[post.slug]
  if (!number) throw new Error(`Missing essay number for ${post.slug}`)
  return { ...post, number, abstract: post.description, published: toIso(post.date) }
})


const shortNames: Record<string, string> = {
  LinkMe: "LinkMe",
  ReferRush: "ReferRush",
  "Extraordinary.club": "Extraordinary",
  "FnBC.ltd": "FnBC",
  "MailTime Email Client": "MailTime",
}

/** Where he has worked, newest first, by the name the site uses. The roles and dates are on the résumé. */
export const employers = profile.experience.map(({ company }) => {
  const name = shortNames[company]
  if (!name) throw new Error(`No short name for ${company}`)
  return name
})

/** What kind of thing each shipped project is. The résumé's stack line is used where there is one. */
const kinds: Record<string, string> = { "plain corners": "Mac app", comuse: "MCP tools" }
export const kind = (project: string) => profile.projects.find(p => p.name === project)?.stack ?? kinds[project]

const cited: Record<string, { words: string; href: string }> = {
  "Every distributed system is a log with opinions.": { words: "Every distributed system is a log with opinions.", href: "/blog/the-log-is-the-database" },
  "fsync() is a promise, and storage does not always keep it.": { words: "fsync() is a promise", href: "/blog/your-storage-is-lying-to-you" },
  "Rewrite it in Rust, but profile it first.": { words: "profile it first", href: "/blog/16m-rps-rust-url-shortener" },
}

/** The convictions in resume-data.json. Some cite the essay that argues them. The homepage states three of them. */
export const theses = profile.convictions.map(text => ({ text, cite: cited[text] }))

/** Questions he has not answered yet, each derived from something he has published. The homepage shows the first three. */
export const openQuestions: { text: string; from: string; source?: { label: string; href: string } }[] = [
  {
    text: "When an agent’s runtime restarts in the middle of a task, which steps can it replay from the log, and which must it never run twice?",
    from: "From ",
    source: { label: "Morse", href: "/projects/morse" },
  },
  {
    text: "On LongMemEval-S, instantKV found 95.13% of relevant sessions in its first ten results. In a separate test with GPT-6 Luna as reader and judge, 426 of 500 answers were correct. How often was the right session there when the answer was wrong?",
    from: "From the ",
    source: { label: "instantKV benchmarks", href: "https://instantkv.com/benchmarks/" },
  },
  {
    text: "rushort served 1.34M redirects a second with pipelining and 34,423 without. Which number describes a real visitor?",
    from: "From the ",
    source: { label: "rushort measurements", href: "https://github.com/maskjelly/rushort/blob/main/docs/performance-2026-09-30.md" },
  },
  {
    text: "Does an agent’s memory need embeddings, or is something you can read with grep enough?",
    from: "From ",
    source: { label: "instantKV", href: "/projects/instantkv" },
  },
  {
    text: "When storage says “saved”, what is the cheapest way to check?",
    from: "From ",
    source: { label: "your storage is lying to you", href: "/blog/your-storage-is-lying-to-you" },
  },
]
