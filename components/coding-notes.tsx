import Link from "next/link"
import { getLiveStats } from "@/lib/live"
import { compact, getUsage } from "@/lib/usage"
import { BASELINE, CACHE_SHARE } from "@/lib/token-estimate"

const date = (value: string) => new Date(value).toLocaleDateString("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
})
const number = (value: number) => value.toLocaleString("en-US")

export async function CodingNotes() {
  const [live, usage] = await Promise.all([getLiveStats(), getUsage()])
  return (
    <div className="activity-notes">
      <div>
        <h3>Languages</h3>
        {live.languages.length ? (
          <>
            <p>What GitHub picked as the main language in {live.languageTotal} of my repos.</p>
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
        <p>Ghostty, tmux and <Link href="/uses">Neovim</Link>. Too configured. For figuring out how a system should work, pen and paper are still unbeaten.</p>
        {usage ? (
          <p>In the 30 days through {date(usage.updatedAt)}, my coding agents processed {compact(usage.last30.tokens)} tokens, equivalent to ${number(Math.round(usage.last30.cost))} at API prices.</p>
        ) : (
          <p>In one {BASELINE.days}-day sample, Claude Code and Codex processed about {BASELINE.processed / 1e9} billion tokens. Cache reads accounted for {Math.round(CACHE_SHARE * 100)}% of that. The agents wrote {compact(BASELINE.output)} tokens.</p>
        )}
      </div>
    </div>
  )
}
