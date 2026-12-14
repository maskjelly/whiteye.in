import { CodingNotes } from "@/components/coding-notes"
import { profileImage, currentJob, contributionSummary } from "@/lib/profile"
import profile from "@/lib/resume-data.json"
import Link from "next/link"
import type { Metadata } from "next"
import { JsonLd, PERSON_ID, SITE } from "@/lib/structured-data"
import { Axis, Colophon, Inscription, MetaBlock } from "@/components/monolith"
import "../profile.css"

export const revalidate = 1800
export const dynamic = "force-static"

const updated = profile.updated
const stack = (name: string) => profile.projects.find(project => project.name === name)?.stack
const description = `Aaryan Singh’s work at ${currentJob.company}, open-source projects and Rust tools for AI agents.`

export const metadata: Metadata = {
  title: "Now",
  description,
  alternates: { canonical: "/now" },
  openGraph: { images: [profileImage], title: "Now · Aaryan Singh", description, url: `${SITE}/now`, type: "website" },
  twitter: { images: [profileImage], title: "Now · Aaryan Singh", description, card: "summary_large_image" },
}

export default function NowPage() {
  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${SITE}/now#page`,
          url: `${SITE}/now`,
          name: "Now · Aaryan Singh",
          description,
          dateModified: updated,
          about: { "@id": PERSON_ID },
          isPartOf: { "@id": `${SITE}/#website` },
          inLanguage: "en",
        }}
      />
      <header className="page-head">
        <hgroup>
          <Inscription>Now.</Inscription>
          <p className="alias">What I’m doing lately.</p>
        </hgroup>
        <Axis tiles={3} seed="now" />
      </header>
      <div className="shaft">
        <section aria-label="What I’m doing lately">
          <MetaBlock
            revised={updated}
            rows={[
              ["Location", profile.location],
              ["After", <a key="after" href="https://nownownow.com/about" rel="noopener">nownownow</a>],
            ]}
          />
          <ul className="ledger register">
            <li className="pair">
              <span className="name">Work</span>
              <div className="note">
                <p>
                  I’m the {currentJob.role.toLowerCase()} at <a href={currentJob.url}>{currentJob.company}</a>.
                  I work remotely from {profile.location} on a creator platform for consumers and businesses.
                  I’m especially interested in storage, concurrency and what happens to latency under load.
                </p>
                <small>{currentJob.period.replace(" - ", " – ")}</small>
              </div>
            </li>
            <li className="pair">
              <span className="name">instantKV</span>
              <div className="note">
                <p>
                  I built <a href="https://instantkv.com" rel="noopener">instantKV</a>, local-first memory in Rust with BM25
                  search, topic/tag/time filters and a native OpenCode MCP. Agents keep useful facts and task state across
                  restarts without a model or cloud call.
                </p>
                <p>
                  Published <a href="https://instantkv.com/benchmarks/" rel="noopener">full retrieval results</a> for
                  LongMemEval-S, LoCoMo and three BEIR datasets. LongMemEval-S scored 95.13% Recall@10 with 14.34 MiB sampled
                  server RAM on an M4 Pro. Answer accuracy was 85.20% with GPT-6 Luna, which is a separate model-based test.
                  Phone integration is still planned.
                </p>
                <small>{stack("instantKV")}</small>
              </div>
            </li>
            <li className="pair">
              <span className="name">Morse</span>
              <div className="note">
                <p>
                  I also built <a href="https://github.com/maskjelly/morse" rel="noopener">Morse</a>, a Rust agent runtime
                  that keeps running when the client disconnects, with streamed tool output, session replay and crash recovery.
                </p>
                <small>{stack("Morse")}</small>
              </div>
            </li>
            <li className="pair">
              <span className="name">Open source</span>
              <div className="note">
                <p>
                  {profile.oss} My <Link href="/resume#open-source">contribution record</Link> includes {contributionSummary}
                </p>
              </div>
            </li>
            <li className="pair">
              <span className="name">Reading</span>
              <div className="note">
                <p>
                  I’m rereading <em>Designing Data-Intensive Applications</em>.
                </p>
              </div>
            </li>
          </ul>
          <p className="onward">
            <Link href="/#achievements">More of my work</Link>
            <Link href="/contact">Get in touch</Link>
          </p>
        </section>

        <CodingNotes />
        <Colophon cite={{ title: "Now.", year: new Date(updated).getUTCFullYear(), path: "/now" }} />
      </div>
    </article>
  )
}
