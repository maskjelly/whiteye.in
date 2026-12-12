import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { getLiveStats } from "@/lib/live"
import { compact, getUsage } from "@/lib/usage"
import { BASELINE, CACHE_SHARE } from "@/lib/token-estimate"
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
  const [live, usage] = await Promise.all([getLiveStats(), getUsage()])
  const { total, days, streak, best } = live.contributions
  const through = days[days.length - 1].date
  return (
    <section id="live">
      <header>
        <h2>GitHub activity</h2>
        <a href="https://github.com/maskjelly">@maskjelly ↗</a>
      </header>
      <p>
        <strong>{number(total)} contributions</strong> in the year through <time dateTime={through}>{date(through)}</time>.
        {best && <> My busiest day was {date(best.date)}, with {number(best.count)} contributions.</>}
        {streak > 0 && <> My streak was {streak} {streak === 1 ? "day" : "days"}.</>}
      </p>
      <ContributionCalendar days={days} />
      <div className="profile-columns activity-notes">
        <div>
          <h3>What I code in</h3>
          {live.languages.length ? (
            <>
              <p>Most common primary languages across {live.languageTotal} public repositories with a detected language.</p>
              <ul className="languages">
                {live.languages.map(({name, count}) => {
                  const share = Math.round(count * 100 / live.languageTotal)
                  return <li key={name}>{name}<span><i style={{width: share + "%"}} /></span>{share}%</li>
                })}
              </ul>
            </>
          ) : <p>I reach for TypeScript and Rust most often. For storage I use Postgres and SQLite.</p>}
          {live.publicRepos !== null && live.stars !== null && (
            <p className="caption">{live.publicRepos} original public repos · {number(live.stars)} stars{live.followers !== null && ` · ${number(live.followers)} followers`}</p>
          )}
        </div>
        <div>
          <h3>How I work</h3>
          <p>My <Link href="/uses">terminal setup</Link> is Ghostty, tmux and a very overconfigured Neovim. I still reach for pen and paper to work through a system.</p>
          {usage ? (
            <p>In the 30 days through {date(usage.updatedAt)}, my coding agents processed {compact(usage.last30.tokens)} tokens, equivalent to ${number(Math.round(usage.last30.cost))} at API prices.</p>
          ) : (
            <p>In one {BASELINE.days}-day sample, Claude Code and Codex processed about {BASELINE.processed / 1e9} billion tokens. Cache reads accounted for {Math.round(CACHE_SHARE * 100)}% of that. The agents wrote {compact(BASELINE.output)} tokens.</p>
          )}
        </div>
      </div>
    </section>
  )
}

export function Achievements() {
  return (
    <div className="record-layout">
      <div className="record">
        <section id="writing">
          <header>
            <h2>Writing</h2>
            <Link href="/blog">All essays <ArrowRight size={16} /></Link>
          </header>
          <p>
            I spent a week trying to figure out why code that worked on x86 lost messages on Graviton.
            I kept blaming the processor. <Link href="/blog/memory-ordering-is-not-what-you-think">I should’ve checked my code first.</Link>
          </p>
          <Writing />
        </section>

        <section id="achievements" tabIndex={-1}>
          <header>
            <h2>Achievements</h2>
            <Link href="/resume">Résumé <ArrowRight size={16} /></Link>
          </header>
          <ul className="awards">
            {profile.awards.map(award => <li key={award}>{award}</li>)}
          </ul>
          <ul className="stories" id="stories">
            {profile.highlights.map(({ title, detail, url }) => (
              <li key={title}>
                <h3>{url ? <a href={url}>{title} <span aria-hidden="true">↗</span></a> : title}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="open-source">
          <header>
            <h2>Open source</h2>
            <a href={mergedPRs}>Merged PRs ↗</a>
          </header>
          <p>
            Maintainers of {contributions.repositoryCount} projects merged <strong>{contributions.totalMerged} of my pull requests</strong>, including 27 in termlens.
            These counts and the stars below are from {date(contributions.checked)}.
          </p>
          <ul className="upstream">
            {contributions.repositories.map(repo => (
              <li key={repo.repository}>
                <a href={repo.mergedUrl}>
                  <strong>{repo.displayName}</strong>
                  <span>{repo.detail}</span>
                  <small>{number(repo.stars)} stars</small>
                </a>
              </li>
            ))}
          </ul>
        </section>
        <Activity />
        <section id="beliefs">
          <header><h2>Things I believe</h2></header>
          <ul className="opinions">{profile.convictions.map(line => <li key={line}>{line}</li>)}</ul>
        </section>
        <section id="contact">
          <header><h2>Write to me</h2><a href="#room">↑ Top</a></header>
          <p>
            If you’ve ever lost data after a successful write, I’d love to hear what happened.
            You can also send me a benchmark you disagree with, or just say hello.
          </p>
          <div className="link-row">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <Link href="/contact">Leave a message</Link>
            <Link href="/about">More about me</Link>
          </div>
        </section>
      </div>
    </div>
  )
}
