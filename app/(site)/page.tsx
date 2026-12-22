import type { Metadata } from "next"
import profile from "@/lib/resume-data.json"
import Link from "next/link"
import { JsonLd, person, projectList, PERSON_ID, PROJECTS_ID, SITE } from "@/lib/structured-data"
import Image from "next/image"
import { Star } from "@/components/star"
import { contributionPath, previews } from "@/lib/objects"
import { posts } from "@/lib/posts"
import star from "./star.jpg"
import { profileImage, currentJob, profileDescription as description, profileTitle } from "@/lib/profile"


export const metadata: Metadata = {
  title: { absolute: profileTitle },
  description,
  alternates: { canonical: "/", types: { "application/json": "/profile.json", "text/plain": "/llms.txt" } },
  openGraph: {
    title: profileTitle,
    description,
    url: SITE,
    siteName: profile.name,
    images: [profileImage],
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

// The benchmark note goes last, so the list doesn't open on a number.
const benchmark = "16m-rps-rust-url-shortener"
const essays = [...posts.filter(post => post.slug !== benchmark), ...posts.filter(post => post.slug === benchmark)]

function contribution(name: string) {
  return <Link href={contributionPath(name)}>{name}</Link>
}

// Only the links in the letter, so the page doesn't carry every preview.
const linked = Object.fromEntries(Object.entries(previews()).filter(([href]) =>
  !href.includes("github.com/") || href.endsWith("/maskjelly")))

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
      <article className="home">
        <Star previews={linked}>
          <Image src={star} alt="" fill priority quality={85} sizes="(max-width: 820px) max(100vw, 50svh), max(52vw, 80svh)" />
        </Star>
        <div className="letter">
          <h1>{profile.name}</h1>
          <p>I’m the founding engineer at <a href={currentJob.url}>{currentJob.company}</a>.</p>
          <p>
            Before that I built payments at <a href="https://referrush.com">ReferRush</a> and search
            at <a href="https://extraordinary.com">Extraordinary</a>. I started in 2022 at MailTime, on email indexing, and
            ran a software agency, FnBC, on the side.
          </p>
          <p>
            I also had a company called MonoPort. People in San Francisco and at robotics labs in the US sent drawings,
            and I had the parts made in China, India, Taiwan and France. I closed it when the logistics began taking all
            my time.
          </p>
          <p>
            I won silver in the National Math Olympiad at 15, and twice at 16. At 17 I hacked Rice University’s website
            and told them how to fix it. A professor brought me to the University of Waterloo as a researcher, and I was
            admitted to study computer engineering. It wasn’t for me. I left at 17.
          </p>
          <p>
            I write systems in Rust, among them <Link href="/projects/instantkv">instantKV</Link>, <Link href="/projects/morse">Morse</Link> and <Link href="/projects/rushort">rushort</Link>.
            Some of my code is in {contribution("Atuin")}, {contribution("ast-grep")}, {contribution("git-cliff")} and {contribution("Podman Desktop")}.
          </p>
          <p>I also write about what breaks, and why:</p>
          <ul>
            {essays.map(post => <li key={post.slug}><Link href={`/blog/${post.slug}`}>{post.title}</Link></li>)}
          </ul>
          <nav aria-label="Contact and more">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <a href="https://github.com/maskjelly">GitHub</a>
            <a href="https://x.com/aaryantwt">X</a>
            <Link href="/resume">Résumé</Link>
            <Link href="/projects">Projects</Link>
            <Link href="/about">About</Link>
          </nav>
        </div>
      </article>
    </>
  )
}
