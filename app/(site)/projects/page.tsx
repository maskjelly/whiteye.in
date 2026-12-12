import { profileImage } from "@/lib/profile"
import { JsonLd, person, projectList, PERSON_ID, PROJECTS_ID, SITE } from "@/lib/structured-data"
import type { Metadata } from "next"
import { ProjectArchive } from "@/components/projects"
import profile from "@/lib/resume-data.json"

const title = `Projects · ${profile.name}`
const description = `${profile.name}’s software projects, including instantKV, Morse and rushort. Browse source code, demos and published benchmarks.`

export const metadata: Metadata = {
  title: "Projects",
  description,
  twitter: { images: [profileImage], title, description, card: "summary_large_image" },
  openGraph: { images: [profileImage], description, title, url: "/projects" },
  alternates: { canonical: "/projects", types: { "application/json": "/profile.json" } },
}

export default function ProjectsPage() {
  const page = {
    "@type": "CollectionPage",
    "@id": `${SITE}/projects#page`,
    name: title,
    url: `${SITE}/projects`,
    description,
    author: { "@id": PERSON_ID },
    mainEntity: { "@id": PROJECTS_ID },
    isPartOf: { "@id": `${SITE}/#website` },
    inLanguage: "en",
    dateModified: profile.updated,
  }
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [person(), page, projectList()] }} />
      <h1 id="list" className="page-title">Projects</h1>
      <ProjectArchive />
    </>
  )
}
