import { walkthroughPath } from "./walkthroughs"
import profile from "@/lib/resume-data.json"
import { currentJob, profileDescription, SITE, socialProfiles } from "./profile"
import { projectItems } from "./project-items"

export { SITE }
export const PERSON_ID = `${SITE}/#person`
export const PROJECTS_ID = `${SITE}/projects#list`

export const author = { "@type": "Person", "@id": PERSON_ID, name: profile.name, url: SITE, sameAs: socialProfiles }

export function person() {
  return {
    ...author,
    givenName: "Aaryan",
    familyName: "Singh",
    email: `mailto:${profile.email}`,
    alternateName: ["maskjelly", "whiteye"],
    jobTitle: currentJob.role,
    worksFor: { "@type": "Organization", name: currentJob.company, url: currentJob.url },
    hasOccupation: { "@type": "Occupation", name: "Software Engineer" },
    award: profile.awards,
    description: profileDescription,
    mainEntityOfPage: { "@id": `${SITE}/#page` },
    homeLocation: { "@type": "Place", name: profile.location },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "personal",
      email: profile.email,
      url: `${SITE}/contact`,
      availableLanguage: "en",
    },
    alumniOf: { "@type": "CollegeOrUniversity", name: "University of Waterloo" },
    knowsAbout: profile.skills.flatMap((s) => s.value.split(", ")),
  }
}

export function projectList() {
  return {
    "@type": "ItemList",
    "@id": PROJECTS_ID,
    name: `Software projects by ${profile.name}`,
    numberOfItems: projectItems.length,
    itemListElement: projectItems.map((item, i) => {
      const project = profile.projects.find(p => p.name === item.title)
      const url = new URL(item.href, SITE).href
      const detail = walkthroughPath(item.title)
      const repository = project?.url ?? (url.startsWith("https://github.com/") ? url : undefined)
      return {
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": repository ? "SoftwareSourceCode" : "SoftwareApplication",
          "@id": `${SITE}/projects#${item.title.replaceAll(" ", "-")}`,
          name: item.title,
          url,
          mainEntityOfPage: detail ? { "@id": SITE + detail + "#page" } : undefined,
          codeRepository: repository,
          programmingLanguage: project?.stack.split(/[ ,]/)[0],
          operatingSystem: item.href === "/plain-corners" ? "macOS" : undefined,
          description: item.description,
          author: { "@id": PERSON_ID },
          subjectOf: project?.evidence ? { "@type": "WebPage", url: project.evidence } : undefined,
        },
      }
    }),
  }
}

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  )
}
