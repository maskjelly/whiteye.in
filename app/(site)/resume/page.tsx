import type { Metadata } from "next"
import Link from "next/link"
import profile from "@/lib/resume-data.json"
import contributions from "@/lib/contributions.json"
import "./resume.css"
import { JsonLd, person, PERSON_ID, SITE } from "@/lib/structured-data"
import { formatDate } from "@/lib/dates"

export const dynamic = "force-static"


const description = "Aaryan Singh: Waterloo dropout, founding engineer, early engineer at Extraordinary, Rice security disclosure at 17, a 1.34M req/s Rust benchmark and 47 merged PRs."

export const metadata: Metadata = {
  title: { absolute: "Aaryan Singh | Software Engineer" },
  description,
  alternates: { canonical: "https://whiteye.in/resume" },
  openGraph: {
    title: "Aaryan Singh | Software Engineer",
    description,
    url: "https://whiteye.in/resume",
    type: "profile",
  },
  twitter: { title: "Aaryan Singh | Software Engineer", description, card: "summary_large_image" },
}

export default function ResumePage() {
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      person(),
      {
        "@type": "ProfilePage", "@id": "https://whiteye.in/resume#page",
        url: "https://whiteye.in/resume", name: "Aaryan Singh | Software Engineer",
        dateModified: profile.updated, mainEntity: { "@id": PERSON_ID }, isPartOf: { "@id": `${SITE}/#website` },
        inLanguage: "en", description,
      },
      {
        "@type": "ItemList", name: "Selected software projects by Aaryan Singh",
        itemListElement: profile.projects.map((p, i) => ({
          "@type": "ListItem", position: i + 1,
          item: { "@type": "SoftwareSourceCode", name: p.name, codeRepository: p.url, description: p.description, author: { "@id": PERSON_ID } },
        })),
      },
    ],
  }

  return (
    <div className="resume-page">
      <JsonLd data={structured} />
      <div className="resume-shell">
        <div id="resume-main">
          <header className="page-header resume-header">
            <h1 className="page-title">{profile.name}</h1>
            <p className="resume-title">Software engineer: product, AI agents and systems</p>
            <p className="resume-intro">{profile.intro}</p>
            <p className="resume-summary">{profile.summary}</p>
            <p className="link-row resume-contact">
              <span>{profile.location}</span>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              <a href="https://github.com/maskjelly" rel="noopener">GitHub</a>
              <a href="https://x.com/aaryantwt" rel="noopener">X</a>
            </p>
            <p className="link-row resume-actions">
              <a href="/Aaryan-Singh-Resume.pdf" download>Download PDF</a>
              <a href="/resume.txt">Plain text</a>
            </p>
          </header>

          <section className="resume-section" aria-labelledby="at-a-glance">
            <h2 className="section-title" id="at-a-glance">The short version</h2>
            <div className="resume-proof">
              {profile.highlights.map(h => <p key={h.title}>
                <span className="run-in-head">{"url" in h ? <a className="quiet" href={h.url}>{h.title}</a> : h.title}</span>{" "}
                {h.detail}
              </p>)}
            </div>
          </section>

          <section className="resume-section" aria-labelledby="open-source">
            <h2 className="section-title" id="open-source">Contributor. 47 merged PRs. 13 repositories.</h2>
            <p className="section-note">My changes are merged in Atuin, Podman Desktop and 11 other public repositories. Each credit links to the accepted work.</p>
            <ul className="rows resume-contributions">{contributions.repositories.map((c, index) => <li key={c.repository} className="keyed run-in">
              <span className="key"><a href={c.url}>{c.displayName}</a></span>
              <span className="gloss">
                {c.detail}.{" "}
                <span className="meta">
                  <a className="quiet" href={c.mergedUrl}>{c.merged} merged {c.merged === 1 ? "PR" : "PRs"}</a>
                  {index < 6 && <>, {c.stars.toLocaleString("en-US")} stars</>}
                </span>
              </span>
            </li>)}</ul>
            <p className="resume-note"><a href="https://github.com/search?q=author%3Amaskjelly+is%3Apr+is%3Amerged+-user%3Amaskjelly&type=pullrequests">All merged external PRs</a>. Repository stars and merged counts checked October 2, 2026.</p>
          </section>

          <section className="resume-section" aria-labelledby="experience">
            <h2 className="section-title" id="experience">Experience</h2>
            {profile.experience.map(e => (
              <article className="resume-entry keyed" key={e.company}>
                <p className="key">{e.period.split(" - ").map((part, i, all) => <span className="nb" key={part}>{part}{i < all.length - 1 ? " – " : ""}</span>)}</p>
                <div className="gloss">
                  <h3>{"url" in e ? <a className="quiet" href={e.url}>{e.company}</a> : e.company}</h3>
                  <p className="resume-role">{e.role}{"location" in e ? `, ${e.location}` : ""}</p>
                  <ul>{e.bullets.map(b => <li key={b}>{b}</li>)}</ul>
                </div>
              </article>
            ))}
          </section>

          <section className="resume-section" aria-labelledby="projects">
            <h2 className="section-title" id="projects">Selected projects</h2>
            {profile.projects.map(p => (
              <article className="resume-entry keyed" key={p.name}>
                <h3 className="key"><a href={p.url}>{p.name}</a></h3>
                <div className="gloss">
                  <p className="resume-role">{p.stack}</p>
                  <p>{p.description}</p>
                  {"extra" in p && <p className="resume-note">{p.extra}</p>}
                  {("demo" in p || "evidence" in p) && <p className="link-row resume-source-links">
                    {"demo" in p && <a href={p.demo}>{p.name === "rushort" ? "Live telemetry" : "Website and docs"}</a>}
                    {"evidence" in p && <a href={p.evidence}>Measurements and conditions</a>}
                  </p>}
                </div>
              </article>
            ))}
            <p className="resume-note">Also built <a href="/plain-corners">Plain Corners</a>, a native macOS utility, and this site, plus a <Link href="/xp">Windows XP desktop</Link> easter egg, in React, Next.js and TypeScript.</p>
          </section>

          <section className="resume-section" aria-labelledby="measurements">
            <h2 className="section-title" id="measurements">Measured, with the conditions attached</h2>
            <p>Current instantKV retrieval runs: Apple M4 Pro, 24 GiB RAM, macOS 27. Server RAM is sampled Rust process RSS; query time excludes model inference.</p>
            <div className="resume-table-wrap" role="region" aria-label="Local memory measurements" tabIndex={0}>
              <table>
                <caption>Full source-evidence retrieval tests. Recall@10 is separate from answer accuracy.</caption>
                <thead><tr><th scope="col">Benchmark</th><th scope="col">Recall@10</th><th scope="col">Server RAM / query p95</th></tr></thead>
                <tbody>
                  <tr><th scope="row">LongMemEval-S · 500 questions</th><td>95.13%</td><td>14.34 MiB / 5.65 ms</td></tr>
                  <tr><th scope="row">LoCoMo · 1,533 scored questions</th><td>57.66%</td><td>11.25 MiB / 0.79 ms</td></tr>
                  <tr><th scope="row">BEIR SciFact · 300 questions</th><td>81.43%</td><td>23.14 MiB / 1.55 ms</td></tr>
                  <tr><th scope="row">BEIR ArguAna · 1,406 questions</th><td>76.96%</td><td>24.78 MiB / 46.83 ms</td></tr>
                  <tr><th scope="row">BEIR NFCorpus · 323 questions</th><td>15.31%</td><td>22.92 MiB / 0.93 ms</td></tr>
                </tbody>
              </table>
            </div>
            <p className="resume-note">LongMemEval-S answer accuracy: 85.20% (426/500), 95% confidence interval 82.0–88.2%. GPT-6 Luna was reader and judge; this is a model variant, not official leaderboard parity. ArguAna had 688 truncated and 1,149 reduced queries. Timings include shared host load. <a href="https://instantkv.com/benchmarks/">All run conditions, limits, comparisons and raw results</a></p>
            <p className="resume-note">Separate structured-memory test: three fresh 10,000-record databases, 512-byte content plus metadata. Recorded binary: 8.31 MiB. All 30,000 memories recovered after process restarts; device power loss was not tested. <a href="https://github.com/maskjelly/instantKV/blob/main/docs/performance.md">Performance report</a></p>
            <p>Earlier HTTP throughput runs: shared four-vCPU VPS, client and server on loopback.</p>
            <div className="resume-table-wrap" role="region" aria-label="Benchmark results" tabIndex={0}>
              <table>
                <caption>Successful throughput; source reports include workload, latency and error counts.</caption>
                <thead><tr><th scope="col">Workload</th><th scope="col">Result</th><th scope="col">Conditions</th></tr></thead>
                <tbody>
                  <tr><th scope="row"><a href="https://github.com/maskjelly/instantKV/blob/main/docs/benchmarks.md">instantKV knowledge GET</a></th><td>4,010 req/s</td><td>16 concurrent clients; p99 47.20 ms</td></tr>
                  <tr><th scope="row"><a href="https://github.com/maskjelly/instantKV/blob/main/docs/benchmarks.md">instantKV durable PUT</a></th><td>744 req/s</td><td>8 concurrent clients; immediate commits; p99 57.65 ms</td></tr>
                  <tr><th scope="row"><a href="https://github.com/maskjelly/rushort/blob/main/docs/performance-2026-09-30.md">rushort redirects</a></th><td>1.34M req/s</td><td>32 connections; pipeline depth 512</td></tr>
                  <tr><th scope="row"><a href="https://github.com/maskjelly/rushort/blob/main/docs/performance-2026-09-30.md">rushort round trip</a></th><td>34,423 req/s</td><td>64 connections; no pipelining</td></tr>
                </tbody>
              </table>
            </div>
            <p className="resume-note">Median of three runs per workload, zero errors. instantKV completed 157,500 measured requests across five profiles. These runs measure specific workloads, not public HTTPS capacity.</p>
          </section>

          <section className="resume-section" aria-labelledby="skills">
            <h2 className="section-title" id="skills">Tools I work with</h2>
            <dl className="rows resume-skills">{profile.skills.map(s => <div key={s.label} className="keyed"><dt className="key">{s.label}</dt><dd className="gloss">{s.value}</dd></div>)}</dl>
          </section>

          <section className="resume-section" aria-labelledby="education">
            <h2 className="section-title" id="education">Education and early work</h2>
            <p>{profile.education}</p>
            <p>{profile.honors}</p>
          </section>
        </div>
        <div className="resume-footer"><p>Updated <time dateTime={profile.updated}>{formatDate(new Date(`${profile.updated}T00:00:00Z`))}</time></p><a href={`mailto:${profile.email}`}>Let’s talk</a></div>
      </div>
    </div>
  )
}
