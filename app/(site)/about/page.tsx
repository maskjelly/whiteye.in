import { CopySource } from "@/components/copy-source"
import type { Metadata } from "next"
import Link from "next/link"
import { profileImage, currentJob, faq } from "@/lib/profile"
import profile from "@/lib/resume-data.json"
import { JsonLd, person, PERSON_ID, SITE } from "@/lib/structured-data"
import { AnswerAnchor } from "./answers"
import "./answers.css"

const title = `About ${profile.name}`
const description = `${profile.name} on working at ${currentJob.company}, leaving Waterloo, building instantKV and rushort, and contributing to open source. Includes benchmark reports and code.`
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/about", types: { "application/json": "/profile.json" } },
  openGraph: { images: [profileImage], title, description, url: "/about" },
  twitter: { images: [profileImage], title, description, card: "summary_large_image" },
}

export default function AboutPage() {
  const questions = {
    "@type": "FAQPage",
    "@id": `${SITE}/about#page`,
    url: `${SITE}/about`,
    name: title,
    description,
    dateModified: profile.updated,
    inLanguage: "en",
    isPartOf: { "@id": `${SITE}/#website` },
    about: { "@id": PERSON_ID },
    author: { "@id": PERSON_ID },
    mainEntity: faq.map(({ id, q, a, sources }) => ({
      "@type": "Question",
      "@id": `${SITE}/about#${id}`,
      url: `${SITE}/about#${id}`,
      name: q,
      acceptedAnswer: {
        "@type": "Answer",
        text: a,
        author: { "@id": PERSON_ID },
        citation: sources.map(source => source.url),
      },
    })),
  }
  return (
    <article className="about">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [person(), questions] }} />
      <h1 className="page-title">Hey, I’m Aaryan.</h1>
      <div className="about-story">
        <p>
          I’m the {currentJob.role.toLowerCase()} at <a href={currentJob.url}>{currentJob.company}</a>.
          I work remotely from {profile.location}. You might know me as <a href="https://github.com/maskjelly">maskjelly</a> or whiteye.
        </p>
        <p>
          At 17, I found a security flaw on Rice University’s website and reported it.
          I went on to study computer engineering at Waterloo, got into the university’s GPU cluster,
          then dropped out to build software full time.
        </p>
        <p>
          Lately I’ve been building <Link href="/projects#instantKV">memory for AI agents</Link> and
          seeing <Link href="/blog/16m-rps-rust-url-shortener">how fast a URL shortener can go</Link>.
          I also help maintain Atuin, Podman Desktop and WebTUI.
        </p>
      </div>
      <div className="link-row">
        <Link href="/#achievements">Achievements</Link>
        <Link href="/now">What I’m doing now</Link>
        <Link href="/uses">My setup</Link>
        <Link href="/contact">Get in touch</Link>
      </div>
      <h2>Quick answers</h2>
      <AnswerAnchor />
      {faq.map(({ id, q, a, sources }) => (
        <details id={id} key={id}>
          <summary>{q}</summary>
          <p>{a}</p>
          <div className="answer-links">
            {sources.map(({ label, url }) => (
              <a key={url} href={url.startsWith(SITE + "/") ? url.slice(SITE.length) : url}>{label}</a>
            ))}
            <CopySource citation={`${profile.name}. “${q}” whiteye.in, ${profile.updated}. ${SITE}/about#${id}`} />
            <a href={`#${id}`} aria-label={`Link to this answer — ${q}`}>Permalink</a>
          </div>
        </details>
      ))}
    </article>
  )
}
