/* eslint-disable @next/next/no-img-element */
import Link from "next/link"
import { openSource, projects } from "@/lib/objects"

export function ProjectArchive() {
  return (
    <>
      <ul className="objects">
        {projects.map(({ title, path, slug, description }) => (
          <li key={title} id={title.replaceAll(" ", "-")}>
            <Link href={path}>
              <img src={`/objects/${slug}.jpg`} alt="" width={640} height={800} loading="lazy" />
              <h2>{title}</h2>
              <p>{description}</p>
            </Link>
          </li>
        ))}
      </ul>
      <h2 id="open-source" className="objects-title">Open source</h2>
      <p>Projects by other people that have my code in them.</p>
      <ul className="objects small">
        {openSource.map(({ displayName, path, slug, detail }) => (
          <li key={slug}>
            <Link href={path}>
              <img src={`/objects/${slug}.jpg`} alt="" width={640} height={800} loading="lazy" />
              <h3>{displayName}</h3>
              <p>{detail}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
