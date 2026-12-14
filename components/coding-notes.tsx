import Link from "next/link"
import { getLiveStats } from "@/lib/live"
import { compact, getUsage } from "@/lib/usage"
import { BASELINE, CACHE_SHARE } from "@/lib/token-estimate"
import { SectionHead, hash, seeded, tessera } from "./monolith"

const date = (value: string) => new Date(value).toLocaleDateString("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
})
const number = (value: number) => value.toLocaleString("en-US")

const TILES = 20
const PITCH = 8

/** A share of the whole as a run of twenty tiles, each worth five percent. */
function Run({ name, share }: { name: string; share: number }) {
  const rand = seeded(hash(name))
  const set = Math.max(1, Math.round(share * TILES / 100))
  return (
    <svg viewBox={`0 0 ${PITCH * TILES} ${PITCH}`} width={200} height={10} aria-hidden="true" focusable="false">
      {Array.from({ length: TILES }, (_, i) => (
        <path key={i} d={tessera(rand, i * PITCH, 0, PITCH, 1.5, 0.42)} className={i < set ? "on" : undefined} />
      ))}
    </svg>
  )
}

export async function CodingNotes() {
  const [live, usage] = await Promise.all([getLiveStats(), getUsage()])
  return (
    <>
      <section aria-labelledby="languages">
        <SectionHead id="languages">Languages</SectionHead>
        {live.languages.length ? (
          <>
            <p>What GitHub picked as the main language in {live.languageTotal} of my repos.</p>
            <ul className="shares">
              {live.languages.map(({ name, count }) => {
                const share = Math.round(count * 100 / live.languageTotal)
                return <li key={name}><span>{name}</span><Run name={name} share={share} /><span className="share">{share}%</span></li>
              })}
            </ul>
          </>
        ) : <p>I reach for TypeScript and Rust most often. For storage I use Postgres and SQLite.</p>}
        {live.publicRepos !== null && live.stars !== null && (
          <p className="tally">{live.publicRepos} original public repos · {number(live.stars)} stars{live.followers !== null && ` · ${number(live.followers)} followers`}</p>
        )}
      </section>
      <section aria-labelledby="how-i-work">
        <SectionHead id="how-i-work">How I work</SectionHead>
        <p>I work in Ghostty, tmux and <Link href="/uses">Neovim</Link>. I work through a design with pen and paper first.</p>
        {usage ? (
          <p>In the 30 days through {date(usage.updatedAt)}, my coding agents processed {compact(usage.last30.tokens)} tokens, equivalent to ${number(Math.round(usage.last30.cost))} at API prices.</p>
        ) : (
          <p>In one {BASELINE.days}-day sample, Claude Code and Codex processed about {BASELINE.processed / 1e9} billion tokens. Cache reads accounted for {Math.round(CACHE_SHARE * 100)}% of that. The agents wrote {compact(BASELINE.output)} tokens.</p>
        )}
      </section>
    </>
  )
}
