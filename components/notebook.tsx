import Link from "next/link"
import { projectItems } from "@/lib/project-items"
import { walkthroughPath } from "@/lib/walkthroughs"
import { activity } from "@/lib/activity"
import contributions from "@/lib/contributions.json"
import { Writing } from "./writing"
import { mergedPRs } from "@/lib/profile"
import profile from "@/lib/resume-data.json"
import { Iris } from "./iris"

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

export async function Eye() {
  const { days } = await activity()
  return <Iris days={days} />
}

const stars = contributions.repositories.reduce((sum, repo) => sum + repo.stars, 0)
const starsRounded = number(Math.floor(stars / 1000) * 1000)

const projectNotes: Record<string, React.ReactNode> = {
  instantKV: <>Local memory for agents. It found <a href="https://instantkv.com/benchmarks/">95.13% of relevant sessions</a> in its first ten results on LongMemEval-S.</>,
  Morse: "A Rust runtime that keeps agents running after you disconnect, with session replay and crash recovery.",
  rushort: <>Rust URL shortener. <a href="https://github.com/maskjelly/rushort/blob/main/docs/performance-2026-09-30.md">1.34M redirects/s on a VPS</a> and a peak of <Link href="/blog/16m-rps-rust-url-shortener">16.8M on my M4 Pro</Link>, both pipelined over loopback.</>,
  TiVM: "Replays what went wrong in a Linux desktop test, down to the screen recording.",
  FireScope: "Run Firebase emulators and deploy functions from the terminal.",
  Rove: "A Rust terminal assistant that streams model responses and tool output to a live observer feed.",
  "plain corners": "A native Mac app for setting the corner radius of windows.",
  comuse: "Tools for letting an agent use a computer through MCP.",
}

export async function Notebook() {
  const { total, days } = await activity()
  const through = days[days.length - 1].date
  return (
    <>
      <section className="claim" aria-label="In short">
        <p>
          <b>
            I won three National Math Olympiad silvers by 16. At 17, I hacked Rice University’s website, told them how to
            fix it, and left the University of Waterloo to build for Silicon Valley.
          </b>{" "}
          I built search at Extraordinary and payments at ReferRush, which reached 30M+ customers. Now I’m the founding
          engineer at LinkMe.
        </p>
      </section>

      <section id="achievements" tabIndex={-1}>
        <Heading title="Highlights" href="/about" label="About" />
        <ul className="highlights">
          <li>
            <b>More than $1M processed at ReferRush.</b>
            <span>As founding engineer, I worked on Shopify integrations, WhatsApp referrals and UPI payouts for a platform with 2,300 merchants.</span>
          </li>
          <li>
            <b>Contained a bank-reversal loop in live payouts.</b>
            <span>I traced it through payment-ID logs at ReferRush, then added a watchdog, worker recovery and payment isolation so other payouts could continue.</span>
          </li>
          <li>
            <b>95.13% Recall@10 with instantKV.</b>
            <span>Local memory for AI agents, measured on all 500 LongMemEval-S questions with 14.34 MiB of server memory.</span>
          </li>
          <li>
            <b>Turned CAD files into parts from four countries.</b>
            <span>I founded MonoPort, a parts SaaS with customers mostly in San Francisco and at US robotics labs. They sent designs, and I handled manufacturers in China, India, Taiwan and France.</span>
          </li>
        </ul>
      </section>

      <section id="awards">
        <Heading title="Awards" />
        <ul className="plain">
          {profile.awards.map(award => <li key={award}>{award}</li>)}
        </ul>
      </section>

      <section id="experience">
        <Heading title="Experience" href="/resume" label="Résumé" />
        <ul className="jobs">
          {profile.experience.map(job => (
            <li key={job.company}>
              <b>{job.url ? <a href={job.url}>{job.company}</a> : job.company}</b>
              <em>{job.role}</em>
              <time>{job.period.replace(" - ", " – ")}</time>
              <span>{job.bullets[0]}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="writing">
        <Heading title="Writing" href="/feed.xml" label="RSS" />
        <Writing />
      </section>

      <section id="projects">
        <Heading title="Projects" href="/projects" label="All projects" />
        <ul className="inventory">
          {projectItems.map(({ title, href, description }) => (
            <li key={title}><Link href={walkthroughPath(title) ?? href}>{title}</Link><span>{projectNotes[title] ?? description}</span></li>
          ))}
        </ul>
      </section>

      <section id="open-source">
        <Heading title="Open source" href={mergedPRs} label="Merged PRs" />
        <p>
          My code is in Atuin, ast-grep, git-cliff, Podman Desktop and other projects with {starsRounded}+ GitHub stars
          between them.{" "}
          I made <a href="https://github.com/maskjelly">{number(total)} contributions</a> on GitHub in the year through{" "}
          <time dateTime={through}>{date(through)}</time>.
        </p>
        <ul className="inventory upstream">
          {contributions.repositories.map(repo => (
            <li key={repo.repository}><a href={repo.mergedUrl}>{repo.displayName}</a><span>{repo.detail}</span></li>
          ))}
        </ul>
      </section>

    </>
  )
}
