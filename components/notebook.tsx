import Link from "next/link"
import { projectItems } from "@/lib/project-items"
import { walkthroughPath } from "@/lib/walkthroughs"
import type { activity } from "@/lib/activity"
import contributions from "@/lib/contributions.json"
import { corpus, employers, kind, openQuestions, theses } from "@/lib/abstracts"
import { Writing } from "./writing"
import { mergedPRs } from "@/lib/profile"
import profile from "@/lib/resume-data.json"
import { Anchor, ContributionCalendar, Ledger, LedgerRow, Numbered, SectionHead } from "./monolith"

const date = (value: string) => new Date(value).toLocaleDateString("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
})
const number = (value: number) => value.toLocaleString("en-US")

type Year = Awaited<ReturnType<typeof activity>>

function Activity({ total, days, streak, best }: Year) {
  const through = days[days.length - 1].date
  return (
    <section id="live" aria-labelledby="activity-head">
      <SectionHead id="activity-head">Activity</SectionHead>
      <p>
        <strong>{number(total)} contributions</strong> in the year through <time dateTime={through}>{date(through)}</time>.
        {best && <> My busiest day was {date(best.date)}, with {number(best.count)} contributions.</>}
        {streak >= 7 && <> My streak was {streak} days.</>}
      </p>
      <ContributionCalendar days={days} />
      <p className="onward">
        <a href="https://github.com/maskjelly">@maskjelly</a>
        <Link href="/now">More about what I’m working on →</Link>
      </p>
    </section>
  )
}

const projectNotes: Record<string, React.ReactNode> = {
  instantKV: <>An agent can look up an old conversation offline. It found <a href="https://instantkv.com/benchmarks/">95.13% of relevant sessions</a> in its first ten results on LongMemEval-S.</>,
  Morse: "I can close my laptop, come back later and see what my agent did.",
  rushort: <>My Rust URL shortener. I measured <a href="https://github.com/maskjelly/rushort/blob/main/docs/performance-2026-09-30.md">1.34M redirects/s on a VPS</a> and a peak of <Link href="/blog/16m-rps-rust-url-shortener">16.8M on my M4 Pro</Link>. Both were pipelined loopback tests.</>,
}

/** How many rows the homepage shows of each list. */
const SHOWN = 3

/** The three convictions the homepage states, in this order. The full list stays in resume-data.json for llms-full.txt. */
const stated = [
  "A claim without a benchmark is an opinion.",
  "fsync() is a promise, and storage does not always keep it.",
  "SQLite is a perfectly sound production database.",
].map(text => {
  const thesis = theses.find(thesis => thesis.text === text)
  if (!thesis) throw new Error(`No conviction reads “${text}”`)
  return thesis
})

/**
 * The homepage after its abstract: what he has written, then what he has built and holds, then where he has been.
 * A seven-tile axis opens each of those three parts; the sections inside a part take three.
 * Every list shows three rows. Essays, projects and open source link to the full list; the theses and
 * the open questions have no page of their own, so they show three and stop.
 * `year` is the homepage's one read of the contribution calendar, so the mosaic and the colophon count the same days.
 */
export function Notebook({ year }: { year: Year }) {
  return (
    <>
      <section id="writing" aria-labelledby="writing-head">
        <SectionHead id="writing-head" tiles={7}>Writing</SectionHead>
        <p>
          I once spent a week working out why my code lost messages on an Amazon Graviton machine.{" "}
          <Link href="/blog/memory-ordering-is-not-what-you-think">The fault was in my code, not the processor.</Link>
        </p>
        <Writing limit={SHOWN} />
        <p className="onward">
          <Link href="/blog">All {corpus.length} essays →</Link>
          <a href="/feed.xml">RSS</a>
        </p>
      </section>

      <section id="projects" aria-labelledby="projects-head">
        <SectionHead id="projects-head" tiles={7}>Projects</SectionHead>
        <p>instantKV, Morse and rushort each have a technical walkthrough with an experiment you can run on the page.</p>
        <Ledger>
          {projectItems.slice(0, SHOWN).map(({ title, href, description }) => (
            <LedgerRow key={title} name={title} href={walkthroughPath(title) ?? href} note={projectNotes[title] ?? description} data={kind(title)} />
          ))}
        </Ledger>
        <p className="onward"><Link href="/projects">All {projectItems.length} projects →</Link></p>
      </section>

      <section id="beliefs" aria-labelledby="theses-head">
        <SectionHead id="theses-head">Theses</SectionHead>
        <Numbered kind="theses" items={stated.map(({ text, cite }) => {
          if (!cite) return { key: text, body: text }
          const [before, after] = text.split(cite.words)
          return { key: text, body: <>{before}<Link href={cite.href}>{cite.words}</Link>{after}</> }
        })} />
      </section>

      <section id="questions" aria-labelledby="open-questions">
        <SectionHead id="open-questions">Open questions</SectionHead>
        <p>Things I don’t know yet. Pointers are welcome.</p>
        <Numbered kind="questions" items={openQuestions.slice(0, SHOWN).map(({ text, from, source }) => ({
          key: text,
          body: text,
          from: <>{from}{source && <Anchor href={source.href}>{source.label}</Anchor>}</>,
        }))} />
      </section>

      <section id="open-source" aria-labelledby="open-source-head">
        <SectionHead id="open-source-head">Open source</SectionHead>
        <p>
          I help maintain Atuin, Podman Desktop and WebTUI part time.
          By {date(contributions.checked)}, maintainers of {contributions.repositoryCount} projects had merged{" "}
          {contributions.totalMerged} of my pull requests, including 27 in termlens.
        </p>
        <Ledger>
          {contributions.repositories.slice(0, SHOWN).map(repo => (
            <LedgerRow key={repo.repository} name={repo.displayName} href={repo.mergedUrl} note={repo.detail} data={`${repo.merged} merged`} />
          ))}
        </Ledger>
        <p className="onward">
          <a href={mergedPRs}>All {contributions.totalMerged} merged pull requests →</a>
          <Link href="/resume#open-source">Open source on my résumé</Link>
        </p>
      </section>

      <Activity {...year} />

      <section id="achievements" tabIndex={-1} aria-labelledby="background-head">
        <SectionHead id="background-head" tiles={7}>Background</SectionHead>
        <p id="stories">
          At 17, I was learning web security and stumbled on a SQL injection flaw on Rice University’s website.
          I sent them a report explaining how to fix it. Later, while studying computer engineering at Waterloo,
          I hacked into the university’s GPU cluster.
        </p>
        <ul className="tiled">
          {profile.awards.map(award => <li key={award}>{award}</li>)}
        </ul>
        <p>
          I have worked at {employers.slice(0, -1).join(", ")} and {employers.at(-1)}.{" "}
          <Link href="/resume">My résumé has the roles and dates</Link>.
        </p>
        <p>
          I type on a <Link href="/uses">Keychron K1</Link>. I’m <Link href="/now">currently</Link> rereading{" "}
          <em>Designing Data-Intensive Applications</em>.
        </p>
        <p className="onward"><Link href="/about">More about me →</Link></p>
      </section>
    </>
  )
}
