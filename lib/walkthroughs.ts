import profile from "./resume-data.json"

export const walkthroughs = [
  {
    name: "instantKV",
    slug: "instantkv",
    headline: "What does an agent remember?",
    description: "Aaryan Singh built instantKV in Rust so an agent can search old sessions offline. See how Recall@10 works and what the 95.13% result measures.",
    intro: "I built instantKV so an agent can find a decision from an earlier session, even on a plane. It stores memory locally and searches it without calling a model.",
    question: "How does instantKV find a memory?",
    explanation: "Suppose you ask which database you picked last Tuesday. A time filter narrows the search to Tuesday. Topic and tag indexes can narrow it further. Then BM25 ranks the remaining text by how well it matches the words in your query. The OpenCode MCP integration lets an agent run that search directly.",
    resultTitle: "What did 95.13% measure?",
    result: "On all 500 LongMemEval-S questions, instantKV achieved 95.13% Recall@10. That measures how many relevant sessions appeared among the first ten results. I sampled 14.34 MiB of server memory on an M4 Pro.",
    caveat: "Finding a session and answering a question are separate tests. With GPT-6 Luna as reader and judge, 426 of 500 answers were correct (85.20%). Changing the reader or judge can change that score.",
    related: ["/about#instantkv", "Recall@10 and answer accuracy"],
  },
  {
    name: "rushort",
    slug: "rushort",
    headline: "How fast is a redirect?",
    description: "Aaryan Singh measured 1.34 million redirects per second with rushort on a four-vCPU VPS. Compare the same Rust service with HTTP pipelining on and off.",
    intro: "I wrote rushort, a Rust URL shortener backed by SQLite. The biggest surprise in benchmarking it was how much the result depended on the way the client sent requests.",
    question: "Why does the client matter?",
    explanation: "Normally a client sends a request and waits for its response. HTTP/1.1 pipelining lets it queue more requests on the same connection while it waits. That gives the server a batch of work to do each time it gets a turn.",
    resultTitle: "What can you reproduce?",
    result: "On a four-vCPU VPS, I measured 34,423 redirects per second over 64 connections without pipelining. With 32 connections and a pipeline depth of 512, rushort handled 1.34 million redirects per second. The latter figure is the median of three eight-second runs with zero errors.",
    caveat: "The runs also differed in connection count and dataset size: 10,000 URLs without pipelining and 1,000 with it. The load generator and server shared a machine. A public HTTPS request also spends time on the network and TLS. My separate M4 Pro run peaked at 16.8 million redirects per second with batches of 128. It used different hardware and a different batch size.",
    related: ["/blog/16m-rps-rust-url-shortener", "Read the M4 Pro experiment"],
  },
  {
    name: "Morse",
    slug: "morse",
    headline: "What if you close the laptop?",
    description: "Morse is Aaryan Singh’s Rust runtime for remote agents. Try a simulated disconnect and see how stored events let a client catch up when it reconnects.",
    intro: "I built Morse to keep a remote agent working when its client disconnects. The runtime owns the session. You can close the laptop and come back to see what happened.",
    question: "What happens while you’re offline?",
    explanation: "The remote runtime runs the task and saves session events. When a client is connected, it also streams tool output. A separate agent can report progress without interrupting the one doing the work.",
    resultTitle: "What did I test?",
    result: "I verified session recovery after restarting a container on a VPS. A dropped connection and a container restart exercise different parts of the system. In the first case the worker can keep running. In the second, recovery depends on the state that was persisted.",
    caveat: "Replaying an event tells the client what happened. Running the original command again could repeat a side effect. That distinction matters as soon as a task writes to a file or posts a message.",
    related: ["/blog/the-log-is-the-database", "Read about replaying a log"],
  },
] as const

export type Walkthrough = typeof walkthroughs[number]

export function walkthroughPath(name: string) {
  const entry = walkthroughs.find(item => item.name === name)
  return entry && `/projects/${entry.slug}`
}

export function walkthroughFor(slug: string) {
  const entry = walkthroughs.find(item => item.slug === slug)
  if (!entry) return
  const project = profile.projects.find(item => item.name === entry.name)
  if (!project) throw new Error(`Missing project for ${slug}`)
  return { ...entry, project }
}
