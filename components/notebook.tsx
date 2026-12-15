import Link from "next/link"
import { projectItems } from "@/lib/project-items"
import { walkthroughPath } from "@/lib/walkthroughs"
import { activity } from "@/lib/activity"
import contributions from "@/lib/contributions.json"
import { Writing } from "./writing"
import { mergedPRs } from "@/lib/profile"
import profile from "@/lib/resume-data.json"
import { ContributionCalendar } from "./contribution-calendar"

const date = (value: string) => new Date(value).toLocaleDateString("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
})
const number = (value: number) => value.toLocaleString("en-US")

function Heading({ title, href, label }: { title: string; href?: string; label?: string }) {
  if (!href) return <header><h2>{title}</h2></header>
  const external = href.startsWith("http") || href.endsWith(".xml")
  return (
    <header>
      <h2>{title}</h2>
      {external ? <a href={href}>{label}</a> : <Link href={href}>{label}</Link>}
    </header>
  )
}

async function Activity() {
  const { total, days, streak, best } = await activity()
  const through = days[days.length - 1].date
  return (
    <section id="live">
      <Heading title="A year in code" href="https://github.com/maskjelly" label="@maskjelly" />
      <p>
        <strong>{number(total)} contributions</strong> in the year through <time dateTime={through}>{date(through)}</time>.
        {best && <> My busiest day was {date(best.date)}, with {number(best.count)} contributions.</>}
        {streak > 0 && <> My streak was {streak} {streak === 1 ? "day" : "days"}.</>}
      </p>
      <ContributionCalendar days={days} />
      <p className="more"><Link href="/now">What I’m working on now</Link></p>
    </section>
  )
}

const projectNotes: Record<string, React.ReactNode> = {
  instantKV: <>Local memory for agents. It found <a href="https://instantkv.com/benchmarks/">95.13% of relevant sessions</a> in its first ten results on LongMemEval-S.</>,
  Morse: "Close the laptop, come back later and see what the agent did.",
  rushort: <>Rust URL shortener. <a href="https://github.com/maskjelly/rushort/blob/main/docs/performance-2026-09-30.md">1.34M redirects/s on a VPS</a> and a peak of <Link href="/blog/16m-rps-rust-url-shortener">16.8M on my M4 Pro</Link>, both pipelined over loopback.</>,
  TiVM: "Replays what went wrong in a Linux desktop test, down to the screen recording.",
  FireScope: "Run Firebase emulators and deploy functions from the terminal.",
  Rove: "A terminal assistant that leaves a public record of the commands it ran.",
  "plain corners": "A tiny Mac app for changing how round your windows are.",
  comuse: "Tools for letting an agent use a computer through MCP.",
}

export function Notebook() {
  return (
    <>
      <section id="achievements" tabIndex={-1}>
        <Heading title="Highlights" href="/about" label="About" />
        <ul className="rows highlights">
          <li>
            <b>Hacked rice.edu at 17.</b>
            <span>At 17, I found a SQL injection flaw on Rice University’s website and sent them a report explaining how to fix it.</span>
          </li>
          <li>
            <b>Hacked into Waterloo’s GPU cluster.</b>
            <span>While studying computer engineering at the University of Waterloo. Then I left to build full time.</span>
          </li>
          <li>
            <b>1.34M redirects/s from a Rust URL shortener.</b>
            <span>rushort on four shared VPS CPUs, pipelined over loopback. Median of three runs, zero errors.</span>
          </li>
          <li>
            <b>16.8M redirects/s peak on an M4 Pro.</b>
            <span>A separate loopback run with batches of 128 requests. <Link href="/blog/16m-rps-rust-url-shortener">How it was measured</Link>.</span>
          </li>
          <li>
            <b>95.13% Recall@10 with instantKV.</b>
            <span>All 500 LongMemEval-S questions on an M4 Pro, with 14.34 MiB of server memory.</span>
          </li>
          <li>
            <b>{contributions.totalMerged} merged pull requests in {contributions.repositoryCount} projects.</b>
            <span>I help maintain Atuin, Podman Desktop and WebTUI part time.</span>
          </li>
        </ul>
        <h3>Awards</h3>
        <ul className="plain">
          {profile.awards.map(award => <li key={award}>{award}</li>)}
        </ul>
      </section>

      <section id="experience">
        <Heading title="Experience" href="/resume" label="Résumé" />
        <ul className="rows">
          {profile.experience.map(job => (
            <li key={job.company}>
              <b>{job.url ? <a href={job.url}>{job.company}</a> : job.company}<em>{job.role}</em></b>
              <span>{job.bullets[0]}</span>
              <time>{job.period}</time>
            </li>
          ))}
        </ul>
        <p>
          I worked on email search at MailTime while running FnBC, my software agency.
          At <a href="https://extraordinary.com">Extraordinary</a> I built the directory for people applying for O-1 visas,
          and at <a href="https://referrush.com">ReferRush</a> I worked on Shopify integrations, WhatsApp referrals and UPI payouts.
        </p>
      </section>

      <section id="writing">
        <Heading title="Writing" href="/feed.xml" label="RSS" />
        <Writing />
      </section>

      <section id="projects">
        <Heading title="Projects" href="/projects" label="All projects" />
        <ul className="rows inventory">
          {projectItems.map(({ title, href, description }) => (
            <li key={title}><Link href={walkthroughPath(title) ?? href}>{title}</Link><span>{projectNotes[title] ?? description}</span></li>
          ))}
        </ul>
      </section>

      <section id="open-source">
        <Heading title="Open source" href={mergedPRs} label="Merged PRs" />
        <p>
          By {date(contributions.checked)}, maintainers of {contributions.repositoryCount} projects had merged{" "}
          {contributions.totalMerged} of my pull requests, including 27 in termlens.
        </p>
        <ul className="rows inventory upstream">
          {contributions.repositories.map(repo => (
            <li key={repo.repository}><a href={repo.mergedUrl}>{repo.displayName}</a><span>{repo.detail}</span></li>
          ))}
        </ul>
      </section>

      <Activity />

      <section id="beliefs">
        <Heading title="Opinions" />
        <ul className="plain">
          <li><Link href="/blog/the-log-is-the-database">Every distributed system is a log with opinions.</Link></li>
          <li><Link href="/blog/your-storage-is-lying-to-you">fsync() is a promise</Link>, and storage does not always keep it.</li>
          <li>Rewrite it in Rust, but <Link href="/blog/16m-rps-rust-url-shortener">profile it first</Link>.</li>
          <li>A claim without a benchmark is an opinion.</li>
          <li>A retry without an idempotency key is merely optimism.</li>
        </ul>
        <p className="aside">
          I live in the terminal and type on a <Link href="/uses">Keychron K1</Link>.{" "}
          <Link href="/now">Currently</Link> reading <em>Designing Data-Intensive Applications</em>. Again.
          The site also has a <Link href="/play">six-key playground</Link>.
        </p>
      </section>
    </>
  )
}
