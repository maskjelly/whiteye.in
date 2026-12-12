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

async function Activity() {
  const { total, days, streak, best } = await activity()
  const through = days[days.length - 1].date
  return (
    <section id="live">
      <header>
        <h2>My year in code</h2>
        <a href="https://github.com/maskjelly">@maskjelly ↗</a>
      </header>
      <p>
        <strong>{number(total)} contributions</strong> in the year through <time dateTime={through}>{date(through)}</time>.
        {best && <> My busiest day was {date(best.date)}, with {number(best.count)} contributions.</>}
        {streak > 0 && <> My streak was {streak} {streak === 1 ? "day" : "days"}.</>}
      </p>
      <ContributionCalendar days={days} />
      <p><Link href="/now">More about what I’m working on →</Link></p>
    </section>
  )
}

const projectNotes: Record<string, React.ReactNode> = {
  instantKV: <>An agent can look up an old conversation offline. It found <a href="https://instantkv.com/benchmarks/">95.13% of relevant sessions</a> in its first ten results on LongMemEval-S.</>,
  Morse: "I can close my laptop, come back later and see what my agent did.",
  rushort: <>My Rust URL shortener. I measured <a href="https://github.com/maskjelly/rushort/blob/main/docs/performance-2026-09-30.md">1.34M redirects/s on a VPS</a> and a peak of <Link href="/blog/16m-rps-rust-url-shortener">16.8M on my M4 Pro</Link>. Both were pipelined loopback tests.</>,
  TiVM: "A replay of what went wrong in a Linux desktop test, down to the screen recording.",
  FireScope: "A way to run Firebase emulators and deploy functions from my terminal.",
  Rove: "A terminal assistant that leaves a public record of the commands it ran.",
  "plain corners": "A tiny Mac app for changing how round your windows are.",
  comuse: "Tools for letting an agent use a computer through MCP.",
}

export function Notebook() {
  return (
    <>
      <section id="achievements" tabIndex={-1}>
        <header><h2>Training data</h2><Link href="/about">More about me →</Link></header>
        <p id="stories">
          At 17, I was learning web security and stumbled on a SQL injection flaw on Rice University’s website.
          I sent them a report explaining how to fix it. Later, while studying computer engineering at Waterloo,
          I hacked into the university’s GPU cluster.
        </p>
        <ul className="medals">
          {profile.awards.map(award => <li key={award}>{award}</li>)}
        </ul>
        <p>
          I worked on email search at MailTime while running FnBC, my software agency.
          I was an early engineer at <a href="https://extraordinary.com">Extraordinary</a>, where I built
          a directory for people applying for O-1 visas. I also worked on Shopify integrations at{" "}
          <a href="https://referrush.com">ReferRush</a>.
        </p>
        <p>
          I live in the terminal and fall into rabbit holes for a living. <Link href="/now">Currently</Link> reading{" "}
          <em>Designing Data-Intensive Applications</em>. Again.
        </p>
      </section>

      <section id="writing">
        <header><h2>Writing</h2><a href="/feed.xml">RSS ↗</a></header>
        <p>
          I once spent a week figuring out why my code lost messages on an Amazon Graviton machine.
          I kept looking at the processor. <Link href="/blog/memory-ordering-is-not-what-you-think">It was my code.</Link>
        </p>
        <Writing />
      </section>

      <section id="projects">
        <header><h2>Things I’ve shipped</h2><Link href="/projects">Project notes →</Link></header>
        <p>
          I have a <Link href="/uses">Keychron K1</Link> on my desk. I gave this site a{" "}
          <Link href="/play">six-key keyboard</Link> of its own. It plays music, runs a terminal and boots Windows XP.
        </p>
        <ul className="inventory">
          {projectItems.map(({ title, href, description }) => (
            <li key={title}><Link href={walkthroughPath(title) ?? href}>{title}</Link><span>{projectNotes[title] ?? description}</span></li>
          ))}
        </ul>
      </section>

      <section id="open-source">
        <header><h2>Open source</h2><a href={mergedPRs}>Merged PRs ↗</a></header>
        <p>
          I help maintain Atuin, Podman Desktop and WebTUI part time.
          By {date(contributions.checked)}, maintainers of {contributions.repositoryCount} projects had merged{" "}
          {contributions.totalMerged} of my pull requests, including 27 in termlens.
        </p>
        <ul className="upstream inventory">
          {contributions.repositories.map(repo => (
            <li key={repo.repository}><a href={repo.mergedUrl}>{repo.displayName}</a><span>{repo.detail}</span></li>
          ))}
        </ul>
      </section>
      <Activity />
      <section id="beliefs">
        <h2>Opinions I’ll defend over email</h2>
        <ul className="opinions">
          <li><Link href="/blog/the-log-is-the-database">Every distributed system is a log with opinions.</Link></li>
          <li><Link href="/blog/your-storage-is-lying-to-you">fsync() is a promise</Link>, and storage does not always keep it.</li>
          <li>Rewrite it in Rust, but <Link href="/blog/16m-rps-rust-url-shortener">profile it first</Link>.</li>
        </ul>
      </section>
    </>
  )
}
