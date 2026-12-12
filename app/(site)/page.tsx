import type { Metadata } from "next"
import profile from "@/lib/resume-data.json"
import Link from "next/link"
import { SiGithub, SiX } from "react-icons/si"
import { Mail, FileText } from "lucide-react"
import { RabbitHole } from "@/components/rabbit-hole"
import { posts } from "@/lib/posts"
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
      <article className="letter" id="room">
        <RabbitHole essays={posts.map(post => post.slug)} />
        <header className="hello">
          <h1>I am AGI.</h1>
          <p className="alias">{profile.name}, for tax purposes.</p>
          <p>
            I’m the {currentJob.role.toLowerCase()} at <a href={currentJob.url}>{currentJob.company}</a>.
            I dropped out of the University of Waterloo to build software full time.
            I work remotely from {profile.location}.
          </p>
          <p>
            I want to see how far one person can push humanity forward. So far I’ve given
            agents <Link href="/projects/instantkv">a memory</Link> and <Link href="/projects/morse">a way to keep working while I sleep</Link>.
            I <Link href="#writing">write about the parts that break</Link>.
          </p>
          <div className="addresses">
            <a href={`mailto:${profile.email}`}><Mail />{profile.email}</a>
            <a href="https://github.com/maskjelly"><SiGithub />GitHub</a>
            <a href="https://x.com/aaryantwt"><SiX />@aaryantwt</a>
            <Link href="/resume"><FileText />Résumé</Link>
          </div>
        </header>
        <Notebook />
        <section id="contact" className="signoff">
          <h2>Talk to me</h2>
          <p>
            If a database has ever told you “saved” and then lost your data, I want to hear that story.
            You can <Link href="/contact">send me a note here</Link> or email <a href={`mailto:${profile.email}`}>{profile.email}</a>.
            No API key required.
          </p>
          <p className="sincerely">Yours sincerely,</p>
          <span className="signature">Aaryan</span>
          <p className="postscript">
            P.S. I once spent three commits fixing CORS on this site.{" "}
            <a href="https://github.com/maskjelly/whiteye.in/commit/ba1a5724e149432c7ebb5adf1d436d83af6d0d1e">I was using localhost.</a>
          </p>
        </section>
      </article>
    </>
  )
}
