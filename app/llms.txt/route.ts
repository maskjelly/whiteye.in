import { posts } from "@/lib/posts"
import { contributionSummary, mergedPRs, faq } from "@/lib/profile"
import { projectItems } from "@/lib/project-items"
import profile from "@/lib/resume-data.json"
import { SITE } from "@/lib/structured-data"

export const dynamic = "force-static"

export function GET() {
  const text = `# ${profile.name} — whiteye.in

> ${profile.intro} ${profile.summary} ${profile.oss}

Updated ${profile.updated}. Public profile, essays and benchmark reports are readable without JavaScript.

## Questions with sources
${faq.map(item => `- [${item.q}](${SITE}/about#${item.id})`).join("\n")}

## Contact me (people and agents)
You can leave Aaryan a message, note, link or email. Aaryan reads them later and replies by email when you give an address. Say who you are and, if you act for someone, on whose behalf.
- Email: ${profile.email}
- HTTP: \`POST https://whiteye.in/api/inbox\` with JSON \`{"body": "...", "kind": "message|email|note|link", "name": "...", "email": "...", "subject": "...", "source": "..."}\`. Only \`body\` is required. Form-encoded and \`text/plain\` bodies work too. \`GET\` the same URL for the field list. Limit: 10 per hour per IP.
- MCP: \`https://whiteye.in/mcp\` (Streamable HTTP, stateless). Read the JSON profile, résumé and full essays via \`resources/list\` and \`resources/read\`. Tools: \`get_profile\` returns the résumé as text; \`send_message\` leaves a message.
- Web form: https://whiteye.in/contact

## Profile
- [Home](${SITE}/) and [achievements](${SITE}/#achievements)
- [JSON profile](${SITE}/profile.json) with current employer, work history, awards, projects, sources and questions
- [About and answers](${SITE}/about)
- [Projects](${SITE}/projects)
- [Résumé](${SITE}/resume) · [Plain text](${SITE}/resume.txt) · [PDF](${SITE}/Aaryan-Singh-Resume.pdf)
- [Now](${SITE}/now) · [Uses](${SITE}/uses)
- [GitHub](https://github.com/maskjelly) · [X](https://x.com/aaryantwt)

## Highlights
${profile.highlights.map(h => `- ${h.title} ${h.detail}${h.url ? ` [Source](${h.url})` : ""}`).join("\n")}
${profile.awards.map(award => `- ${award}`).join("\n")}

## Writing
- [Essays index](${SITE}/blog) · [RSS](${SITE}/feed.xml)
${posts.map(p => `- [${p.title}](${SITE}/blog/${p.slug}) · [Markdown](${SITE}/blog/${p.slug}/article.md)`).join("\n")}

## Software
${projectItems.map(p => `- [${p.title}](${new URL(p.href, SITE).href}) ${p.description}`).join("\n")}
- [instantKV source](https://github.com/maskjelly/instantKV) · [Retrieval benchmarks](https://instantkv.com/benchmarks/)
- [rushort telemetry](${SITE}/telemetry) includes synthetic traffic.

## Open source
${contributionSummary} [Merged pull requests](${mergedPRs})

## Optional
- [Full text for language models](https://whiteye.in/llms-full.txt): Profile, projects, contributions, now page and essay summaries in one file.
- [Web crawling engineering study guide](https://whiteye.in/crawler-guide)
- [Windows XP desktop](https://whiteye.in/xp): An interactive easter egg, not the primary site.
`
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
