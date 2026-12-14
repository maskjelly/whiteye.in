import Link from "next/link"
import type { Metadata } from "next"
import { Catalogue } from "@/components/projects"
import { Colophon, Inscription, SectionHead } from "@/components/monolith"
import { profileImage } from "@/lib/profile"
import profile from "@/lib/resume-data.json"
import { JsonLd, person, projectList, PERSON_ID, PROJECTS_ID, SITE } from "@/lib/structured-data"
import "./works.css"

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
      <article className="shaft works-page">
        <header className="page-head">
          <hgroup>
            <Inscription id="list">Projects.</Inscription>
            <p className="alias">From agent memory to window corners.</p>
          </hgroup>
        </header>
        <section aria-labelledby="list">
          <Catalogue />
        </section>
        <section aria-labelledby="numbers">
          <SectionHead id="numbers">On the numbers</SectionHead>
          <p>
            The entries for instantKV and rushort link to their benchmark reports.{" "}
            <Link href="/#beliefs">A claim without a benchmark is an opinion.</Link>
          </p>
          <p>
            On the same VPS, I tested rushort with 32 connections when pipelining was on and 64 when it was off.
            Those results alone can’t tell you how much of the speedup came from pipelining.
          </p>
          <p>
            A loopback result describes the server. It says nothing about the public internet.
            If you can’t reproduce a figure, <Link href="/contact">I want to know</Link>.
          </p>
        </section>
        <Colophon cite={{ title: "Projects.", year: new Date(profile.updated).getUTCFullYear(), path: "/projects" }} />
      </article>
    </>
  )
}
