import { walkthroughPath } from "@/lib/walkthroughs"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { projectItems } from "@/lib/project-items"
import profile from "@/lib/resume-data.json"

export function ProjectArchive() {
  return (
    <div className="archive">
      {projectItems.map(({ title, href, description }) => {
        const detail = walkthroughPath(title)
        const project = profile.projects.find(p => p.name === title)
        return (
          <section key={title} id={title.replaceAll(" ", "-")}>
            <h2><a href={href}>{title} <ArrowUpRight aria-hidden="true" /></a></h2>
            <p>{description}</p>
            {project && (
              <div className="project-links">
                {detail && <Link href={detail}>Interactive walkthrough</Link>}
                <a href={project.url}>GitHub</a>
                {project.demo && <a href={project.demo}>{title === "rushort" ? "Telemetry" : "Demo"}</a>}
                {project.evidence && <a href={project.evidence}>Benchmarks</a>}
                {title === "instantKV" && <Link href="/about#instantkv">What does Recall@10 measure?</Link>}
                {title === "rushort" && <Link href="/about#rushort">How fast is rushort?</Link>}
                <details>
                  <summary>Build notes</summary>
                  <p>{project.description}</p>
                  {project.extra && <p>{project.extra}</p>}
                </details>
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
