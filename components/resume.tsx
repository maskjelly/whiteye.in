import Link from "next/link"
import profile from "@/lib/resume-data.json"
import contributions from "@/lib/contributions.json"
import { currentJob, mergedPRs } from "@/lib/profile"
import { additionalProjects } from "@/lib/project-items"

export function Resume() {
  return (
    <div className="cv">
      <h1>{profile.name}</h1>
      <p className="cv-role">{currentJob.role} at <a href={currentJob.url}>{currentJob.company}</a> · {profile.location}</p>
      <div className="link-row">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href="https://github.com/maskjelly">GitHub</a>
        <a href="https://x.com/aaryantwt">X</a>
        <a href="/Aaryan-Singh-Resume.pdf" download>Download PDF</a>
        <a href="/resume.txt">Plain text</a>
      </div>
      <p className="cv-summary">{profile.summary}</p>

      <h2>Experience</h2>
      {profile.experience.map((e) => (
        <section key={e.company}>
          <h3>
            <span>{"url" in e && e.url ? <a href={e.url}>{e.company}</a> : e.company}, {e.role}</span>
            <span className="muted">{e.period}</span>
          </h3>
          <ul>
            {e.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </section>
      ))}

      <h2>Projects</h2>
      <ul>
        {profile.projects.map((p) => (
          <li key={p.name}>
            <a href={p.url} rel="noopener">{p.name}</a> <span className="muted">({p.stack})</span>. {p.description}
          </li>
        ))}
        {additionalProjects.map(p => (
          <li key={p.title}><a href={p.href}>{p.title}</a> · {p.description}</li>
        ))}
      </ul>

      <h2 id="open-source">Open source</h2>
      <p>{profile.oss}</p>
      <p>
        As of {contributions.checked}, <a href={mergedPRs} rel="noopener">{contributions.totalMerged} merged pull requests</a> across{" "}
        {contributions.repositoryCount} external repositories. Selected work below, with repository stars from the same date.
      </p>
      <ul>
        {contributions.repositories.map(c => (
          <li key={c.repository}>
            <a href={c.mergedUrl}>{c.displayName}</a> · {c.stars.toLocaleString("en-US")} stars · {c.detail}{" "}
            {c.prs.map(pr => (
              <a key={pr.url} href={pr.url} title={pr.title}>#{pr.url.split("/").pop()}{" "}</a>
            ))}
          </li>
        ))}
      </ul>

      <h2>Skills</h2>
      <ul>
        {profile.skills.map((s) => (
          <li key={s.label}>
            <span className="muted">{s.label}:</span> {s.value}
          </li>
        ))}
      </ul>

      <h2>Education</h2>
      <p>{profile.education}</p>
      <p>{profile.honors}</p>

      <h2>Contact</h2>
      <p>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>, or <Link href="/contact">leave a message</Link>. Agents:{" "}
        <a href="/llms.txt">llms.txt</a>, <a href="/api/inbox">/api/inbox</a> and an MCP server at <code>/mcp</code>.
      </p>
    </div>
  )
}
