import { posts } from "@/lib/posts"
import { contributionSummary, mergedPRs, profileDescription, SITE } from "@/lib/profile"
import { publicProfile } from "@/lib/public-profile"
import profile from "@/lib/resume-data.json"

export const dynamic = "force-static"

export function GET() {
  const { faq, projects, person } = publicProfile()
  const text = `# ${profile.name} — whiteye.in

> ${profileDescription} Aaryan also goes by ${person.alternateName.join(" and ")}.

Profile updated ${profile.updated} · [Person identifier](${person["@id"]})

## Profile and sources
- [Current work](${SITE}/now) · [About](${SITE}/about) · [Setup](${SITE}/uses)
- [Home](${SITE}/) · [Achievements and awards](${SITE}/#achievements) · [Projects](${SITE}/projects)
- [Résumé](${SITE}/resume) · [Plain text](${SITE}/resume.txt) · [PDF](${SITE}/Aaryan-Singh-Resume.pdf)
- [GitHub](https://github.com/maskjelly) · [X](https://x.com/aaryantwt)
- [JSON profile](${SITE}/profile.json) includes dated work history, software, evidence, answers and essay links.
- [Full text](${SITE}/llms-full.txt) includes the answers, benchmark conditions and essay summaries.

## Questions with sources
Each link opens one answer with its supporting sources. The fragment is also the MCP question ID.
${faq.map(item => `- [${item.q}](${item.url})`).join("\n")}

## Software
${projects.map(p => [
  `- [${p.name}](${p.page})`,
  p.description,
  `[Project](${p.url})`,
  p.walkthrough && `[Walkthrough](${p.walkthrough})`,
  p.demo && `[Website](${p.demo})`,
  p.evidence && `[Benchmarks](${p.evidence})`,
].filter(Boolean).join(" ")).join("\n")}
- [rushort telemetry](${SITE}/telemetry) includes synthetic traffic.

## Highlights
${profile.highlights.map(h => `- ${h.title} ${h.detail}${h.url ? ` [Source](${h.url})` : ""}`).join("\n")}
${profile.awards.map(award => `- ${award}`).join("\n")}

## Writing
- [Essays index](${SITE}/blog) · [RSS](${SITE}/feed.xml)
${posts.map(p => `- [${p.title}](${SITE}/blog/${p.slug}) · [Markdown](${SITE}/blog/${p.slug}/article.md)`).join("\n")}

## Open source
${profile.oss} ${contributionSummary} [Merged pull requests](${mergedPRs})

## Agent access and contact
- [MCP server](${SITE}/mcp) supports stateless Streamable HTTP. Use \`get_answer\` with \`{"id":"linkme"}\` for a sourced answer, or \`get_profile\` for the résumé. The JSON profile, résumé and full essays are available through \`resources/list\` and \`resources/read\`.
- Email ${profile.email} or use the [contact form](${SITE}/contact).
- To leave a message, use the MCP tool \`send_message\` or POST \`{"body":"..."}\` to the [inbox API](${SITE}/api/inbox). Say who you represent and include an email for replies. Only \`body\` is required. GET the inbox URL for field names and limits.

## Optional
- [Web crawling engineering study guide](${SITE}/crawler-guide)
- [Windows XP desktop](${SITE}/xp)
`
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
