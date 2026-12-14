import type { Metadata } from "next"
import profile from "@/lib/resume-data.json"
import Link from "next/link"
import { JsonLd, person, projectList, PERSON_ID, PROJECTS_ID, SITE } from "@/lib/structured-data"
import { Notebook } from "@/components/notebook"
import { animatedProfileImage, profileImage, currentJob, profileDescription as description, profileTitle } from "@/lib/profile"
import { activity } from "@/lib/activity"
import { corpus } from "@/lib/abstracts"
import { works } from "@/lib/works"
import { Axis, Colophon, Inscription, MetaBlock, SectionHead } from "@/components/monolith"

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

// "Founding engineer": the résumé's role in sentence case, to open the line under the name.
const role = currentJob.role.charAt(0) + currentJob.role.slice(1).toLowerCase()

export default async function HomePage() {
  const year = await activity()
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
      <article id="room">
        <div className="slab">
          <div className="slab-face">
            <Inscription size="slab">{`${profile.name}.`}</Inscription>
            <p className="alias"><span>{role} at {currentJob.company}.</span> <span>Systems, storage and agents.</span></p>
          </div>
          <Axis tiles={13} seed="slab" />
        </div>
        <div className="shaft">
          <section aria-labelledby="abstract">
            <MetaBlock
              revised={profile.updated}
              rows={[
                ["Location", profile.location],
                ["Essays", <Link key="essays" href="#writing">{corpus.length}</Link>],
                ["Projects", <Link key="projects" href="#projects">{works.length}</Link>],
              ]}
            />
            <SectionHead id="abstract" tiles={0}>Abstract</SectionHead>
            <p>
              I’m the {currentJob.role.toLowerCase()} at <a href={currentJob.url}>{currentJob.company}</a>.
              I dropped out of the University of Waterloo to build software full time.
              I work remotely from {profile.location}.
            </p>
            <p>
              I want to see how far one person can push humanity forward. So far I’ve
              built <Link href="/projects/instantkv">instantKV</Link>, a memory for agents,
              and <Link href="/projects/morse">Morse</Link>, which keeps an agent working after I disconnect.
              I <Link href="#writing">write about the parts that break</Link>.
            </p>
            <ul className="addresses">
              <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
              <li><a href="https://github.com/maskjelly">GitHub</a></li>
              <li><a href="https://x.com/aaryantwt">@aaryantwt</a></li>
              <li><Link href="/resume">Résumé</Link></li>
            </ul>
          </section>
          <Notebook year={year} />
          <section id="contact" aria-labelledby="contact-head">
            <SectionHead id="contact-head">Contact</SectionHead>
            <p>
              If a database has ever told you “saved” and then lost your data, I want to hear that story.
              You can <Link href="/contact">send me a note here</Link> or email <a href={`mailto:${profile.email}`}>{profile.email}</a>.
            </p>
          </section>
          <Colophon cite={{ title: `${profile.name}.`, year: new Date(profile.updated).getUTCFullYear() }}>
            The mosaic is {year.days.length} tesserae, one for each day.
          </Colophon>
        </div>
      </article>
    </>
  )
}
