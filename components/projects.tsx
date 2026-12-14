import Link from "next/link"
import { walkthroughPath } from "@/lib/walkthroughs"
import { works, type Work } from "@/lib/works"
import { Anchor } from "./monolith"

const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })

/** A work's results, one to a row: the figure, what it counts, then the conditions and where it is published. */
export function Measures({ work, caveat = true }: { work: Work; caveat?: boolean }) {
  if (!work.measured) return null
  return (
    <>
      <ul className="ledger measures" aria-label={`${work.title}: results and their conditions`}>
        {work.measured.map(({ figure, what, conditions, source }) => (
          <li key={figure + what} className="pair">
            <span className="name figure">{figure}</span>
            <span className="note">
              {what}
              <small>
                {conditions.join(" · ")}
                {source && (
                  <> · <Anchor href={source.href}>{source.label}{source.date && <>, <time dateTime={source.date}>{day(source.date)}</time></>}</Anchor></>
                )}
              </small>
            </span>
          </li>
        ))}
      </ul>
      {caveat && work.caveat && <p className="caveat">{work.caveat}</p>}
    </>
  )
}

/** The list at /projects: number, name, kind and stack, one line about it, its results, then where to read more. */
export function Catalogue() {
  return (
    <ol className="works numbered">
      {works.map(work => {
        const { title, href, description, project, id, number } = work
        const detail = walkthroughPath(title)
        return (
          <li key={title} id={id}>
            <span className="num" aria-hidden="true">{number}</span>
            <div className="work">
              <h2><Anchor href={href}>{title}</Anchor></h2>
              <p className="data">{[work.kind, work.stack].filter(Boolean).join(" · ")}</p>
              <p className="summary">{description}</p>
              <Measures work={work} />
              {project && (
                <>
                  <p className="onward">
                    {detail && <Link href={detail}>Technical walkthrough</Link>}
                    <a href={project.url}>Source</a>
                    {project.demo && <a href={project.demo}>{title === "rushort" ? "Telemetry" : "Demo"}</a>}
                  </p>
                  <details className="build-notes">
                    <summary>Implementation details</summary>
                    <p>{project.description}</p>
                    {project.extra && <p>{project.extra}</p>}
                  </details>
                </>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
