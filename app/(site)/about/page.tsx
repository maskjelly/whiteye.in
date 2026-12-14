import type { Metadata } from "next"
import Link from "next/link"
import { profileImage, currentJob, faq } from "@/lib/profile"
import profile from "@/lib/resume-data.json"
import { JsonLd, person, PERSON_ID, SITE } from "@/lib/structured-data"
import { Anchor, Axis, Colophon, Inscription, MetaBlock, SectionHead } from "@/components/monolith"
import "../profile.css"

const title = `About ${profile.name}`
const description = `${profile.name} on growing up with math competitions, studying at Waterloo, running FnBC, building search at MailTime and Extraordinary, and working at ${currentJob.company}.`
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/about", types: { "application/json": "/profile.json" } },
  openGraph: { images: [profileImage], title, description, url: "/about" },
  twitter: { images: [profileImage], title, description, card: "summary_large_image" },
}

// "O-1" should not break after its hyphen.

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
    <article>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [person(), questions] }} />
      <header className="page-head">
        <hgroup>
          <Inscription>About me.</Inscription>
          <p className="alias">Software engineer from {profile.location}.</p>
        </hgroup>
        <Axis tiles={3} seed="about" />
      </header>
      <div className="shaft">
        <section aria-labelledby="in-short">
          <MetaBlock
            revised={profile.updated}
            rows={[
              ["Location", profile.location],
              ["Answers", <a key="answers" href="#answers">{faq.length}, with sources</a>],
            ]}
          />
          <SectionHead id="in-short" tiles={0}>In short</SectionHead>
          <p>
            I’m the {currentJob.role.toLowerCase()} at <a href={currentJob.url}>{currentJob.company}</a>.
            I work remotely from {profile.location}. You might know me as <a href="https://github.com/maskjelly">maskjelly</a> or whiteye.
          </p>
          <p>
            I like building things a lot of people can use at once. I’m also very happy spending a week
            figuring out <Link href="/blog/memory-ordering-is-not-what-you-think">where a single message went</Link>.
          </p>
        </section>

        <section aria-labelledby="at-length">
          <SectionHead id="at-length">At length</SectionHead>
          <ol className="chapters numbered">
            <li>
              <span className="num" aria-hidden="true">1</span>
              <div>
                <h3>Math, security and a detour through Waterloo</h3>
                <p>
                  Between 15 and 17, I won three silver medals in the National Math Olympiad. Around the same
                  time I was teaching myself about web security. At 17, I found a flaw on Rice University’s
                  website and wrote to them with a way to reproduce it and a suggested fix.
                </p>
                <p>
                  I went to the University of Waterloo for computer engineering, hacked into the university’s
                  GPU cluster and eventually dropped out to build software full time.
                </p>
              </div>
            </li>
            <li>
              <span className="num" aria-hidden="true">2</span>
              <div>
                <h3>Searching inboxes, directories and conversations</h3>
                <p>
                  I’ve spent a surprising amount of time helping people find things. At MailTime I worked on
                  email indexing, search and automation. For those two years I also ran FnBC, my software agency,
                  building web apps and AI agents for clients.
                </p>
                <p>
                  At Extraordinary I built the directory and search so people applying for
                  O‑1 visas could find lawyers and advisors. I’ve also worked on Shopify integrations and UPI
                  payouts at ReferRush.
                </p>
                <p>
                  These days I’m interested in how software remembers past conversations. I wrote <Link href="/projects/instantkv">instantKV</Link> in Rust
                  so an agent can look up what you told it three sessions ago, even on a laptop with no internet.
                </p>
              </div>
            </li>
            <li>
              <span className="num" aria-hidden="true">3</span>
              <div>
                <h3>Where did the row go?</h3>
                <p>
                  I once made two copies of a SQLite database right after saving a single row. One copy came
                  back empty. The other had the row. The difference was one tiny file, the write-ahead log.
                  I <Link href="/blog/the-log-is-the-database">wrote up the experiment</Link> so you can try it too.
                </p>
              </div>
            </li>
            <li>
              <span className="num" aria-hidden="true">4</span>
              <div>
                <h3>On my desk</h3>
                <p>
                  I’m into mechanical keyboards, terminals and distributed systems. I type on a Keychron K1,
                  spend a lot of time in Neovim and still work through designs with pen and paper.
                  I also help maintain <Link href="/#open-source">Atuin, Podman Desktop and WebTUI</Link>.
                </p>
              </div>
            </li>
          </ol>
          <p className="onward">
            <Link href="/#achievements">Achievements</Link>
            <Link href="/now">What I’m doing now</Link>
            <Link href="/uses">My setup</Link>
            <Link href="/contact">Get in touch</Link>
          </p>
        </section>

        <section id="answers" aria-labelledby="quick-answers">
          <SectionHead id="quick-answers">Quick answers</SectionHead>
          <p>Each answer names its sources. Its question is its permanent link.</p>
          <ol className="answers ledger numbered">
            {faq.map(({ id, q, a, sources }, i) => (
              <li id={id} key={id}>
                <span className="num" aria-hidden="true">{i + 1}</span>
                <div className="entry">
                  <h3 className="name"><a className="permalink" href={`#${id}`}>{q}</a></h3>
                  <p className="abstract">{a}</p>
                  <small className="refs">
                    <span>
                      {sources.length === 1 ? "Source" : "Sources"}:{" "}
                      {sources.map(({ label, url }, n) => (
                        <span key={url}>
                          {n > 0 && ", "}
                          <Anchor href={url.startsWith(SITE + "/") ? url.slice(SITE.length) : url}>{label}</Anchor>
                        </span>
                      ))}
                    </span>
                  </small>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <Colophon cite={{ title: "About me.", year: new Date(profile.updated).getUTCFullYear(), path: "/about" }} />
      </div>
    </article>
  )
}
