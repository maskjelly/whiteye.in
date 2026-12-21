import Link from "next/link"
import { getLiveStats } from "@/lib/live"

export async function CodingNotes() {
  const live = await getLiveStats()
  return (
    <div className="activity-notes">
      <div>
        <h3>Languages</h3>
        {live.languages.length ? (
          <>
            <p>Most common primary languages across {live.languageTotal} repositories.</p>
            <ul className="languages">
              {live.languages.map(({name, count}) => {
                const share = Math.round(count * 100 / live.languageTotal)
                return <li key={name}>{name}<span><i style={{width: share + "%"}} /></span>{share}%</li>
              })}
            </ul>
          </>
        ) : <p>I reach for TypeScript and Rust most often. For storage I use Postgres and SQLite.</p>}
      </div>
      <div>
        <h3>How I work</h3>
        <p>I use Ghostty, tmux and <Link href="/uses">Neovim</Link>, and work through system designs with pen and paper first.</p>
      </div>
    </div>
  )
}
