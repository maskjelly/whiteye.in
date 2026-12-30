import { CodingNotes } from "@/components/coding-notes"
import { profileImage, currentJob, contributionSummary } from "@/lib/profile"
import profile from "@/lib/resume-data.json"
import Link from "next/link"
import type { Metadata } from "next"
import { JsonLd, PERSON_ID, SITE } from "@/lib/structured-data"

export const revalidate = 1800
export const dynamic = "force-static"

const updated = profile.updated
const description = `Aaryan Singh’s work at ${currentJob.company}, open-source projects and tools for AI agents.`

export const metadata: Metadata = {
  title: "Now",
  description,
  alternates: { canonical: "/now" },
  openGraph: { images: [profileImage], title: "Now · Aaryan Singh", description, url: `${SITE}/now`, type: "website" },
  twitter: { images: [profileImage], title: "Now · Aaryan Singh", description, card: "summary_large_image" },
}

export default function NowPage() {
  return (
    <>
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
      <header className="page-header">
        <h1 className="page-title">Current work</h1>
        <p className="page-meta">
          <span>
            Updated <time dateTime={updated}>{new Date(updated).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}</time>. The idea comes from{" "}
            <a href="https://nownownow.com/about" rel="noopener">nownownow</a>.
          </span>
        </p>
      </header>
      <article className="prose-mono">
        <p>
          I’m the {currentJob.role.toLowerCase()} at <a href={currentJob.url}>{currentJob.company}</a>.
          I work remotely from {profile.location} on the social operating system for creators.
          I’m especially interested in storage, concurrency and what happens to latency under load.
        </p>
        <p>
          This month I launched <Link href="/projects/formpakka">FormPakka</Link>, which picks government jobs in India
          for each person every day and gets the application ready, in English and Hindi. I also released{" "}
          <Link href="/projects/quillsign">Quillsign</Link>, open-source e-signatures where the PDF never leaves your
          browser, and <Link href="/projects/fleetbox">fleetbox</Link>, the setup I use to run many coding agents on one
          machine.
        </p>
        <p>
          I built <a href="https://instantkv.com" rel="noopener">instantKV</a>, local-first memory in Rust with BM25
          search, topic/tag/time filters and a native OpenCode MCP. Agents keep useful facts and task state across
          restarts without a model or cloud call.
        </p>
        <p>
          I published <a href="https://instantkv.com/benchmarks/" rel="noopener">full retrieval results</a> for
          LongMemEval-S, LoCoMo and three BEIR datasets. LongMemEval-S scored 95.13% Recall@10 with 14.34 MiB sampled
          server RAM on an M4 Pro. Answer accuracy was 85.20% with GPT-6 Luna, which is a separate model-based test.
          Phone integration is still planned.
        </p>
        <p>
          I also built <a href="https://github.com/maskjelly/morse" rel="noopener">Morse</a>, a Rust agent runtime
          that keeps running when the client disconnects, with streamed tool output, session replay and crash recovery.
        </p>
        <p>
          {profile.oss} My <Link href="/resume#open-source">contribution record</Link> includes {contributionSummary}
        </p>
        <p>
          I’m rereading <em>Designing Data-Intensive Applications</em>.
        </p>
        <p>
          <Link href="/resume">More of my work</Link>, or <Link href="/contact">get in touch</Link>.
        </p>
      </article>
      <CodingNotes />
    </>
  )
}
