import { CopySource } from "@/components/copy-source"
import type { Metadata } from "next"
import Link from "next/link"
import { profileImage, currentJob, faq } from "@/lib/profile"
import profile from "@/lib/resume-data.json"
import { JsonLd, person, PERSON_ID, SITE } from "@/lib/structured-data"
import { AnswerAnchor } from "./answers"
import "./answers.css"

const title = `About ${profile.name}`
const description = `${profile.name} on growing up with math competitions, studying at Waterloo, running FnBC, building search at MailTime and Extraordinary, and working at ${currentJob.company}.`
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
      <h1 className="page-title">Aaryan Singh, in human terms.</h1>
      <div className="about-story">
        <p>
          I’m the {currentJob.role.toLowerCase()} at <a href={currentJob.url}>{currentJob.company}</a>.
          I work remotely from {profile.location}. You might know me as <a href="https://github.com/maskjelly">maskjelly</a> or whiteye.
        </p>
        <p>
          I like building things a lot of people can use at once. I’m also very happy spending a week
          figuring out <Link href="/blog/memory-ordering-is-not-what-you-think">where a single message went</Link>.
        </p>
        <h2>Math, security and a detour through Waterloo</h2>
        <p>
          Between 15 and 17, I won three silver medals in the National Math Olympiad. Around the same
          time I was teaching myself about web security. At 17, I found a flaw on Rice University’s
          website and wrote to them with a way to reproduce it and a suggested fix.
        </p>
        <p>
          I went to the University of Waterloo for computer engineering, hacked into the university’s
          GPU cluster and eventually dropped out to build software full time.
        </p>
        <h2>Searching inboxes, directories and conversations</h2>
        <p>
          I’ve spent a surprising amount of time helping people find things. At MailTime I worked on
          email indexing, search and automation. For those two years I also ran FnBC, my software agency,
          building web apps and AI agents for clients.
        </p>
        <p>
          At Extraordinary I built the directory and search so people applying for
          O-1 visas could find lawyers and advisors. I’ve also worked on Shopify integrations and UPI
          payouts at ReferRush.
        </p>
        <p>
          These days I’m interested in how software remembers past conversations. I wrote <Link href="/projects/instantkv">instantKV</Link> in Rust
          so an agent can look up what you told it three sessions ago, even on a laptop with no internet.
        </p>
        <h2>Where did the row go?</h2>
        <p>
          I once made two copies of a SQLite database right after saving a single row. One copy came
          back empty. The other had the row. The difference was one tiny file, the write-ahead log.
          I <Link href="/blog/the-log-is-the-database">wrote up the experiment</Link> so you can try it too.
        </p>
        <h2>On my desk</h2>
        <p>
          I’m into mechanical keyboards, terminals and distributed systems. I type on a Keychron K1,
          spend a lot of time in Neovim and still work through designs with pen and paper.
          I also help maintain <Link href="/#open-source">Atuin, Podman Desktop and WebTUI</Link>.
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
