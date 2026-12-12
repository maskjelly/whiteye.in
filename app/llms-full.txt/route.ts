import profile from "@/lib/resume-data.json"
import contributions from "@/lib/contributions.json"
import { posts } from "@/lib/posts"
import { currentJob, contributionSummary, mergedPRs, SITE } from "@/lib/profile"
import { publicProfile } from "@/lib/public-profile"

export const dynamic = "force-static"

export function GET() {
  const { faq, projects, person } = publicProfile()
  const lines: string[] = [
    `# ${profile.name} — full text for language models`,
    "",
    `Profile updated ${profile.updated} · [Canonical profile](${SITE}/) · [Person identifier](${person["@id"]}) · [JSON](${SITE}/profile.json)`,
    "",
    "## Who",
    "",
    `${profile.name}. ${profile.headline}. ${profile.location}. ${profile.email}.`,
    profile.intro,
    profile.summary,
    "",
    "Links: https://github.com/maskjelly · https://x.com/aaryantwt · " + `${SITE}/resume · ${SITE}/Aaryan-Singh-Resume.pdf`,
    "",
    "## Contact",
    "",
    `[Contact form](${SITE}/contact) · [Email](mailto:${profile.email}) · [Inbox API](${SITE}/api/inbox)`,
    `Send a message with the MCP tool send_message at ${SITE}/mcp or POST the JSON object {"body":"..."} to ${SITE}/api/inbox. Include a reply address in the email field.`,
    "",
    "## The short version",
    "",
    ...profile.highlights.flatMap((h) => [`- ${h.title} ${h.detail}${"url" in h && h.url ? ` (${h.url})` : ""}`]),
    "",
    "## Now",
    "",
    `${currentJob.role} at ${currentJob.company} (${currentJob.period}). ${currentJob.bullets[0]} ${currentJob.url}`,
    `[Current work](${SITE}/now) · [Résumé](${SITE}/resume)`,
    "",
    "## Questions and answers",
    "",
    ...faq.flatMap(({ q, a, url, sources }) => [
      `### [${q}](${url})`, a,
      ...sources.map(({ label, url }) => `- [${label}](${url})`), "",
    ]),
    "## Convictions",
    "",
    ...profile.convictions.map(line => `- ${line}`),
    "",
    "## Experience",
    "",
  ]

  for (const e of profile.experience) {
    lines.push(`### ${e.role}, ${e.company} (${e.period})${"location" in e && e.location ? ` · ${e.location}` : ""}`)
    if ("url" in e && e.url) lines.push(e.url)
    lines.push(...e.bullets.map((b) => `- ${b}`), "")
  }

  lines.push("## Projects", "")
  for (const p of projects) {
    const extra = profile.projects.find(item => item.name === p.name)?.extra
    lines.push(`### [${p.name}](${p.page})${p.stack ? ` (${p.stack})` : ""}`, p.description)
    if (extra) lines.push(extra)
    lines.push(`- [Project](${p.url})`)
    if (p.walkthrough) lines.push(`- [Interactive walkthrough](${p.walkthrough})`)
    if (p.demo) lines.push(`- [Website](${p.demo})`)
    if (p.evidence) lines.push(`- [Benchmark report](${p.evidence})`)
    lines.push("")
  }

  lines.push(
    "## Open source",
    "",
    profile.oss,
    contributionSummary,
    "",
    `### [Selected contributions](${SITE}/resume#open-source)`,
    "",
    ...contributions.repositories.flatMap((c) => [
      `- ${c.displayName} (${c.repository}, ${c.stars.toLocaleString("en-US")} stars): ${c.merged} merged PR${c.merged === 1 ? "" : "s"}. ${c.detail}. ${c.mergedUrl}`,
    ]),
    `Stars and merged counts checked ${contributions.checked}. [All merged external pull requests](${mergedPRs})`,
    "",
    "## Skills",
    "",
    ...profile.skills.map((s) => `- ${s.label}: ${s.value}`),
    "",
    "## Education and recognition",
    "",
    profile.education,
    profile.honors,
    "",
    "## Measured results",
    "",
    "instantKV retrieval (Apple M4 Pro, 24 GiB RAM, macOS 27; sampled Rust server RSS; query p95 excludes model inference):",
    "- LongMemEval-S: 95.13% Recall@10; 500 questions; 14.34 MiB RSS; 5.65 ms query p95.",
    "- LoCoMo: 57.66% Recall@10; 1,533 scored questions; 11.25 MiB RSS; 0.79 ms query p95.",
    "- BEIR SciFact: 81.43% Recall@10; 300 questions; 23.14 MiB RSS; 1.55 ms query p95.",
    "- BEIR ArguAna: 76.96% Recall@10; 1,406 questions; 24.78 MiB RSS; 46.83 ms query p95.",
    "- BEIR NFCorpus: 15.31% Recall@10; 323 questions; 22.92 MiB RSS; 0.93 ms query p95.",
    "- LongMemEval-S answer accuracy: 85.20% (426/500), 95% CI 82.0–88.2%, GPT-6 Luna reader and judge; a model variant, not official leaderboard parity.",
    "Source: https://instantkv.com/benchmarks/",
    "",
    "HTTP throughput (shared four-vCPU VPS, client and server on loopback, median of three runs, zero errors):",
    "- rushort redirects: 1.34M req/s with 32 connections and pipeline depth 512.",
    "- rushort round trip: 34,423 req/s with 64 connections and no pipelining.",
    "- instantKV knowledge GET: 4,010 req/s, 16 concurrent clients, p99 47.20 ms.",
    "- instantKV durable PUT: 744 req/s, 8 concurrent clients, p99 57.65 ms.",
    "These measure specific workloads, not public HTTPS capacity. Source: https://github.com/maskjelly/rushort/blob/main/docs/performance-2026-09-30.md",
    "",
    "## Writing",
    "",
    `Index: ${SITE}/blog · RSS: ${SITE}/feed.xml · Each essay is readable as HTML without JavaScript.`,
    "",
    ...posts.flatMap((p) => [
      `### ${p.title}`,
      `${SITE}/blog/${p.slug} · Published ${p.date}${p.updated ? `, updated ${p.updated}` : ""} · ${p.readingTime}`,
      p.description,
      `Full Markdown: ${SITE}/blog/${p.slug}/article.md`,
      "",
    ]),
    "## Other pages",
    "",
    `- ${SITE}/uses: hardware, editor and stack.`,
    `- ${SITE}/plain-corners: native macOS utility for window corner radius.`,
    `- ${SITE}/telemetry: live rushort analytics; includes synthetic benchmark traffic.`,
    `- ${SITE}/xp: an interactive Windows XP desktop easter egg.`,
    ""
  )

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  })
}
