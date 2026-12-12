import { walkthroughPath } from "./walkthroughs"
import { posts } from "./posts"
import { faq, contributionSummary, mergedPRs } from "./profile"
import contributions from "./contributions.json"
import { projectItems } from "./project-items"
import profile from "./resume-data.json"
import { person, SITE } from "./structured-data"

export function publicProfile() {
  return {
    updated: profile.updated,
    person: { "@context": "https://schema.org", ...person() },
    experience: profile.experience,
    achievements: profile.highlights,
    openSource: {
      roles: profile.oss,
      summary: contributionSummary,
      url: mergedPRs,
      checked: contributions.checked,
      repositories: contributions.repositories,
    },
    projects: projectItems.map(({ title, href, description }) => {
      const project = profile.projects.find(p => p.name === title)
      const path = walkthroughPath(title)
      return {
        name: title,
        walkthrough: path && SITE + path,
        url: project?.url ?? new URL(href, SITE).href,
        page: `${SITE}/projects#${title.replaceAll(" ", "-")}`,
        description: project?.description ?? description,
        stack: project?.stack,
        demo: project?.demo,
        evidence: project?.evidence,
      }
    }),
    education: profile.education,
    faq: faq.map(answer => ({ ...answer, url: `${SITE}/about#${answer.id}` })),
    writing: posts.map(p => ({
      title: p.title,
      url: `${SITE}/blog/${p.slug}`,
      markdown: `${SITE}/blog/${p.slug}/article.md`,
      description: p.description,
      published: new Date(`${p.date} UTC`).toISOString(),
      updated: new Date(`${p.updated ?? p.date} UTC`).toISOString(),
    })),
    links: {
      about: `${SITE}/about`,
      currentWork: `${SITE}/now`,
      resume: `${SITE}/resume.txt`,
      contact: `${SITE}/contact`,
      agentGuide: `${SITE}/llms.txt`,
      rss: `${SITE}/feed.xml`,
      mcp: `${SITE}/mcp`,
    },
  }
}
