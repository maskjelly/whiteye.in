import type { Metadata } from "next"
import profile from "@/lib/resume-data.json"
import Link from "next/link"
import { JsonLd, person, projectList, PERSON_ID, PROJECTS_ID, SITE } from "@/lib/structured-data"
import { Notebook } from "@/components/notebook"
import { animatedProfileImage, profileImage, currentJob, profileDescription as description, profileTitle } from "@/lib/profile"

export const revalidate = 1800

export const metadata: Metadata = {
  title: { absolute: profileTitle },
  description,
  alternates: { canonical: "/", types: { "application/json": "/profile.json", "text/plain": "/llms.txt" } },
  openGraph: {
    title: profileTitle,
    description,
    url: SITE,
    siteName: profile.name,
    images: [animatedProfileImage, profileImage],
    type: "profile",
    firstName: "Aaryan",
    lastName: "Singh",
    username: "maskjelly",
  },
  twitter: {
    title: profileTitle,
    description,
    site: "@aaryantwt",
    creator: "@aaryantwt",
    card: "player",
    players: [{ playerUrl: `${SITE}/card`, streamUrl: "", width: 1200, height: 630 }],
    images: [profileImage],
  },
}

export default function HomePage() {
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      person(),
      {
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        url: SITE,
        name: profile.name,
        alternateName: "whiteye",
        description,
        inLanguage: "en",
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE}/#page`,
        url: SITE,
        name: profileTitle,
        description,
        dateModified: profile.updated,
        image: profileImage.url,
        isPartOf: { "@id": `${SITE}/#website` },
        mainEntity: { "@id": PERSON_ID },
        author: { "@id": PERSON_ID },
        mentions: { "@id": PROJECTS_ID },
        relatedLink: [`${SITE}/about`, `${SITE}/projects`, `${SITE}/resume`, `${SITE}/blog`],
        inLanguage: "en",
      },
      projectList(),
    ],
  }

  return (
    <>
      <JsonLd data={structured} />
      <article className="home" id="room">
        <header className="intro">
          <h1>{profile.name}</h1>
          <p className="sub">
            {currentJob.role} at <a href={currentJob.url}>{currentJob.company}</a>, working remotely from {profile.location}.
          </p>
          <p className="tagline">I am AGI.</p>
          <p>
            I want to see how far one person can push humanity forward. So far I’ve given
            agents <Link href="/projects/instantkv">a memory</Link> and <Link href="/projects/morse">a way to keep working while I sleep</Link>.
          </p>
          <p>
            I <Link href="#writing">write about the parts that break</Link>. I dropped out of the University of Waterloo to build software full time.
          </p>
          <nav className="contact-row" aria-label="Contact">
            <a href={`mailto:${profile.email}`}>Email</a>
            <a href="https://github.com/maskjelly">GitHub</a>
            <a href="https://x.com/aaryantwt">X</a>
            <Link href="/resume">Résumé</Link>
          </nav>
        </header>
        <Notebook />
        <section id="contact" className="signoff">
          <h2>Contact</h2>
          <p>
            If a database has ever told you “saved” and then lost your data, I want to hear that story.
            You can <Link href="/contact">send me a note here</Link> or email <a href={`mailto:${profile.email}`}>{profile.email}</a>.
          </p>
        </section>
      </article>
    </>
  )
}
