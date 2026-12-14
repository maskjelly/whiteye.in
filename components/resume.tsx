import Link from "next/link"
import profile from "@/lib/resume-data.json"
import contributions from "@/lib/contributions.json"
import { kind } from "@/lib/abstracts"
import { contributionsChecked, currentJob, mergedPRs } from "@/lib/profile"
import { additionalProjects } from "@/lib/project-items"
import { Axis, Colophon, Inscription, Ledger, LedgerRow, SectionHead } from "./monolith"

const span = (period: string) => period.replace(" - ", " – ")
// "School | what I studied | how it ended": the plain-text and PDF résumés print the string as it is.
const [school, ...studies] = profile.education.split(" | ")

export function Resume() {
  return (
    <article className="vita">
      <header className="page-head">
        <hgroup>
          <Inscription>{profile.name}</Inscription>
          <p className="alias">{currentJob.role} at <a href={currentJob.url}>{currentJob.company}</a> · {profile.location}</p>
        </hgroup>
        <ul className="addresses">
          <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
          <li><a href="https://github.com/maskjelly"><span className="screen-only">GitHub</span><span className="print-only">github.com/maskjelly</span></a></li>
          <li><a href="https://x.com/aaryantwt"><span className="screen-only">X</span><span className="print-only">x.com/aaryantwt</span></a></li>
          <li className="screen-only"><a href="/Aaryan-Singh-Resume.pdf" download>Download PDF</a></li>
          <li className="screen-only"><a href="/resume.txt">Plain text</a></li>
        </ul>
        <Axis tiles={3} seed="resume" />
      </header>

      <div className="shaft">
        <section aria-labelledby="experience">
          <SectionHead id="experience" tiles={0}>Experience</SectionHead>
          {profile.experience.map((e) => (
            <div className="post" key={e.company}>
              <h3>{"url" in e && e.url ? <a href={e.url}>{e.company}</a> : e.company}<span>, {e.role}</span></h3>
              <p className="when">{span(e.period)}</p>
              <ul className="tiled">
                {e.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section aria-labelledby="projects">
          <SectionHead id="projects">Projects</SectionHead>
          <Ledger>
            {profile.projects.map((p) => (
              <LedgerRow key={p.name} name={p.name} href={p.url} note={p.description} data={p.stack} />
            ))}
            {additionalProjects.map(p => (
              <LedgerRow key={p.title} name={p.title} href={p.href} note={p.description} data={kind(p.title)} />
            ))}
          </Ledger>
        </section>

        <section id="open-source" aria-labelledby="open-source-head">
          <SectionHead id="open-source-head">Open source</SectionHead>
          <p>{profile.oss}</p>
          <p>
            As of <time dateTime={contributions.checked}>{contributionsChecked}</time>, <a href={mergedPRs} rel="noopener">{contributions.totalMerged} merged pull requests</a> across{" "}
            {contributions.repositoryCount} external repositories. Selected work below, with repository stars from the same date.
          </p>
          <Ledger>
            {contributions.repositories.map(c => (
              <LedgerRow
                key={c.repository}
                name={c.displayName}
                href={c.mergedUrl}
                note={c.detail}
                data={<>
                  {c.stars.toLocaleString("en-US")} stars ·{" "}
                  {c.prs.map(pr => (
                    <a key={pr.url} href={pr.url} title={pr.title}>#{pr.url.split("/").pop()}</a>
                  ))}
                </>}
              />
            ))}
          </Ledger>
        </section>

        <section aria-labelledby="skills">
          <SectionHead id="skills">Skills</SectionHead>
          <Ledger>
            {profile.skills.map((s) => (
              <LedgerRow key={s.label} name={s.label} note={s.value} />
            ))}
          </Ledger>
        </section>

        <section aria-labelledby="education">
          <SectionHead id="education">Education</SectionHead>
          <Ledger>
            <LedgerRow name={school} note={`${studies.join(". ")}.`} />
          </Ledger>
          <p>{profile.honors}</p>
        </section>

        <section className="screen-only" aria-labelledby="contact">
          <SectionHead id="contact">Contact</SectionHead>
          <p>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>, or <Link href="/contact">leave a message</Link>. Agents:{" "}
            <a href="/llms.txt">llms.txt</a>, <a href="/api/inbox">/api/inbox</a> and an MCP server at <code>/mcp</code>.
          </p>
        </section>

        <Colophon>Revised <time dateTime={profile.updated}>{new Date(profile.updated).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</time>.</Colophon>
      </div>
    </article>
  )
}
