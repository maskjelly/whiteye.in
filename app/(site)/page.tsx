import type { Metadata } from "next"
import profile from "@/lib/resume-data.json"
import Link from "next/link"
import { SiGithub, SiX } from "react-icons/si"
import { ArrowUpRight, ArrowRight, FileText } from "lucide-react"
import { posts } from "@/lib/posts"
import { Keypad } from "@/components/keypad"
import { FeaturedWork } from "@/components/featured-work"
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
      <section id="room" className="studio-intro">
        <div className="bio">
          <h1>{profile.name}</h1>
          <p className="role">{currentJob.role} at <a href={currentJob.url}>{currentJob.company}<ArrowUpRight /></a></p>
          <p className="lead">I’m based in {profile.location}. I build memory for AI agents in Rust.</p>
          <div className="profile-links">
            <a href="https://github.com/maskjelly"><SiGithub />maskjelly</a>
            <a href="https://x.com/aaryantwt"><SiX />aaryantwt</a>
            <Link href="/resume"><FileText />Résumé</Link>
          </div>
        </div>
        <Keypad essays={posts.map(post => post.slug)} />
      </section>
      <section className="work-shelf" aria-labelledby="selected-work">
        <header>
          <h2 id="selected-work">Selected projects</h2>
          <Link href="/projects">All projects <ArrowRight /></Link>
        </header>
        <FeaturedWork />
      </section>
      <Achievements />
    </>
  )
}
