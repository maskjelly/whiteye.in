import Link from "next/link"
import { activity } from "@/lib/activity"
import contributions from "@/lib/contributions.json"
import { projectItems } from "@/lib/project-items"
import { Writing } from "./writing"
import { mergedPRs } from "@/lib/profile"
import profile from "@/lib/resume-data.json"
import { RecordMenu } from "./navbar"
import { ContributionCalendar } from "./contribution-calendar"
import { XpIcon } from "./xp-icons"

export async function Achievements() {
  const { total, days, streak, best } = await activity()
  const through = new Date(days[days.length - 1].date).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  })

  return (
    <div className="record-layout" id="achievements" tabIndex={-1}>
      <RecordMenu />
      <article className="record">
        <header>
          <h2><XpIcon name="trophy" size={38} />Achievements</h2>
          <a href="#room">↑ Top</a>
        </header>
        <p>
          I’m <Link href="/about">{profile.name}</Link> (maskjelly), a software engineer in {profile.location}.
          I built <Link href="/projects#instantKV">instantKV</Link> for local AI memory and{" "}
          <Link href="/projects#rushort">rushort</Link> to see how fast a Rust URL shortener could go.
        </p>
        <ul className="stories">
          {profile.highlights.map(({ title, detail, url }) => (
            <li key={title}>
              <h3>{url ? <a href={url}>{title} <span aria-hidden="true">↗</span></a> : title}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ul>
        <h2>Awards</h2>
        <ul className="awards">{profile.awards.map(award => <li key={award}>{award}</li>)}</ul>

        <h2 id="open-source">Open source</h2>
        <p>{profile.oss}</p>
        <p>
          As of {new Date(contributions.checked).toLocaleDateString("en-US", {
            month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
          })}, I’d landed <a href={mergedPRs}>{contributions.totalMerged} pull requests</a> across{" "}
          {contributions.repositoryCount} external repositories, including 27 in termlens.
        </p>
        <details>
          <summary>Selected contributions</summary>
          <dl>
            {contributions.repositories.map(repo => (
              <div key={repo.repository}>
                <dt><a href={repo.mergedUrl}>{repo.displayName} ↗</a></dt>
                <dd>{repo.detail}</dd>
              </div>
            ))}
          </dl>
          <Link href="/resume#open-source">View individual pull requests</Link>
        </details>

        <h2>GitHub activity</h2>
        <p>
          <a href="https://github.com/maskjelly">{total.toLocaleString("en-US")} contributions</a> in the year
          through {through}. My busiest day had {best?.count} contributions.
          {streak > 0 && <> My streak was {streak} {streak === 1 ? "day" : "days"}.</>}
        </p>
        <ContributionCalendar days={days} />
        <details>
          <summary>Languages and AI usage</summary>
          <p>In December 2026, my public repositories were 37% TypeScript, 16% Python, 16% Rust, 5% Go, 5% Shell and 5% Ruby.</p>
          <p>For the seven days ending December 12, I estimated 14.1B tokens across Claude Code and Codex. Roughly 98% were cache reads and 51.3M were output tokens.</p>
        </details>

        <h2>Projects and writing</h2>
        <details>
          <summary>All {projectItems.length} projects</summary>
          <dl>
            {projectItems.map(project => (
              <div key={project.title}>
                <dt><a href={project.href}>{project.title} ↗</a></dt>
                <dd>{project.description}</dd>
              </div>
            ))}
          </dl>
          <Link href="/projects">Demos, benchmarks and build notes</Link>
        </details>
        <details>
          <summary>Essays on systems and performance</summary>
          <Writing />
        </details>

        <h2>Convictions</h2>
        <ul className="opinions">{profile.convictions.map(line => <li key={line}>{line}</li>)}</ul>
        <div className="link-row">
          <Link href="/projects">Projects</Link>
          <Link href="/blog">Writing</Link>
          <Link href="/contact">Contact</Link>
          <a href="#room">↑ Top</a>
        </div>
      </article>
    </div>
  )
}
