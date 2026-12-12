import type { Metadata } from "next"
import profile from "@/lib/resume-data.json"
import Link from "next/link"
import { SiGithub, SiX } from "react-icons/si"
import { NightTrain, Location } from "@/components/desk"
import { Monsoon } from "@/components/monsoon"
import { DeskMenu } from "@/components/desk-menu"
import { JsonLd, person, projectList, PERSON_ID, PROJECTS_ID, SITE } from "@/lib/structured-data"
import { Achievements } from "@/components/achievements"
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
      <div className="home" id="room">
        <div className="intro">
          <h1>{profile.name.split(" ")[0]} <span>{profile.name.split(" ").slice(1).join(" ")}</span></h1>
          <p>{currentJob.role} at <a href={currentJob.url}>{currentJob.company}</a></p>
          <DeskMenu />
        </div>
        <div className="quick-links">
          <a href="https://github.com/maskjelly" aria-label="GitHub" title="GitHub"><SiGithub /></a>
          <a href="https://x.com/aaryantwt" aria-label="X" title="X"><SiX /></a>
          <Link href="/resume">Résumé</Link>
        </div>
        <Location />
        <NightTrain />
        <Monsoon />
      </div>
      <Achievements />
    </>
  )
}
