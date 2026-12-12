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
          <div className="lead">
            <p>
              I work remotely from {profile.location}. I make software and <Link href="#writing">write about the parts that break</Link>.
              Lately I’ve been building <Link href="/projects/instantkv">memory for AI agents</Link> in Rust.
            </p>
            <p>
              I’m a little obsessed with mechanical keyboards. There’s a Keychron K1 on <Link href="/uses">my desk</Link>. The one here plays music.
            </p>
          </div>
          <div className="profile-links">
            <a href="https://github.com/maskjelly"><SiGithub />maskjelly</a>
            <a href="https://x.com/aaryantwt"><SiX />aaryantwt</a>
            <Link href="/resume"><FileText />Résumé</Link>
          </div>
        </div>
        <Keypad essays={posts.map(post => post.slug)} />
      </section>
      <section className="personal-intro profile-columns" aria-label="About me">
        <div>
          <h2>How I got here</h2>
          <p>
            As a teenager I split my time between math olympiads and web security.
            I won three silver medals and, at 17, found a SQL injection flaw on Rice University’s website.
            I sent them a report explaining how to fix it.
          </p>
          <p>
            I studied computer engineering at the University of Waterloo, then <Link href="/about">dropped out to build software full time</Link>.
          </p>
          <p>
            I built email search at MailTime and ran a software agency called FnBC on the side.
            At <a href="https://extraordinary.com">Extraordinary</a>, I built a directory to help O-1 visa applicants find lawyers and advisors.
          </p>
        </div>
        <div>
          <h2>These days</h2>
          <p>
            I’m building <a href={currentJob.url}>LinkMe</a>, a platform for creators and businesses.
            I also help maintain{" "}
            <Link href="#open-source">Atuin, Podman Desktop and WebTUI</Link> part time.
          </p>
          <p>
            I’m rereading <em>Designing Data-Intensive Applications</em>. I keep coming back to the same
            question. If the power goes out the instant a database tells you it saved your work,{" "}
            <Link href="/blog/your-storage-is-lying-to-you">will it still be there?</Link>
          </p>
          <p>
            I like numbers I can reproduce. If you’re curious about any of mine, I publish my{" "}
            <Link href="/projects/rushort#results">benchmarks and how I ran them</Link>.
          </p>
        </div>
      </section>
      <section className="work-shelf" id="projects" aria-labelledby="selected-work">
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
