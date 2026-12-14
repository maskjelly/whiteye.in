import { CopySource } from "@/components/copy-source"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Axis, Colophon, Inscription, MetaBlock, SectionHead } from "@/components/monolith"
import { Measures } from "@/components/projects"
import profile from "@/lib/resume-data.json"
import { author, JsonLd, projectList, SITE } from "@/lib/structured-data"
import { walkthroughs, walkthroughFor } from "@/lib/walkthroughs"
import { work as workFor } from "@/lib/works"
import { Experiment } from "./experiment"
import "../works.css"
import "./project.css"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => walkthroughs.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = walkthroughFor((await params).slug)
  if (!entry) notFound()
  const { name, headline, slug, description } = entry
  const title = `${name} · ${headline}`
  const url = `${SITE}/projects/${slug}`
  const images = [{ url: url + "/opengraph-image", alt: title, width: 1200, height: 630, type: "image/png" }]
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images, type: "website", siteName: author.name },
    twitter: { title, description, images, card: "summary_large_image", creator: "@aaryantwt" },
  }
}

export default async function WalkthroughPage({ params }: Props) {
  const entry = walkthroughFor((await params).slug)
  if (!entry) notFound()
  const { project, name, headline, slug, related } = entry
  const work = workFor(name)
  const url = `${SITE}/projects/${slug}`
  const year = new Date(profile.updated).getUTCFullYear()
  const software = projectList().itemListElement.find(({ item }) => item.name === name)!.item
  const graph = [
    author, software,
    {
      "@type": "WebPage", "@id": url + "#page", url, name: `${name} · ${headline}`,
      author: { "@id": author["@id"] }, mainEntity: { "@id": software["@id"] },
      description: entry.description, image: url + "/opengraph-image", inLanguage: "en",
      isPartOf: { "@id": SITE + "/#website" }, citation: [project.url, project.evidence].filter(Boolean),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Projects", item: SITE + "/projects" },
        { "@type": "ListItem", position: 2, name, item: url },
      ],
    },
  ]
  return (
    <article className="shaft monograph">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />
      <header className="page-head" data-long>
        <p className="data crumb"><Link href="/projects">Projects</Link> · No. {work.number} · {name}</p>
        <Inscription>{headline}</Inscription>
        <Axis tiles={3} seed={slug} />
      </header>
      <section aria-labelledby="abstract">
        <MetaBlock
          rows={[
            ["Kind", work.kind],
            ["Stack", project.stack],
            ...(work.status ? [["Status", work.status] as [string, string]] : []),
            ...(work.confidence ? [["Confidence", work.confidence] as [string, string]] : []),
          ]}
        />
        <SectionHead id="abstract" tiles={0}>Abstract</SectionHead>
        <p>{entry.intro}</p>
      </section>
      <section>
        <Axis tiles={3} seed={slug + "-mechanism"} />
        <p className="section-head">Mechanism</p>
        <h2>{entry.question}</h2>
        <p>{entry.explanation}</p>
        <Experiment slug={slug} />
      </section>
      <section>
        <Axis tiles={3} seed={slug + "-results"} />
        <p className="section-head">Results</p>
        <h2 id="results">{entry.resultTitle}</h2>
        <p>{entry.result}</p>
        <Measures work={work} caveat={false} />
        <p>{entry.caveat}</p>
      </section>
      <nav aria-labelledby="sources">
        <SectionHead id="sources">Sources</SectionHead>
        <ul className="tiled">
          <li><a href={project.url}>{name} source</a></li>
          {project.evidence && <li><a href={project.evidence}>Benchmark report</a></li>}
          {project.demo && <li><a href={project.demo}>{name === "rushort" ? "Live telemetry" : "Project site"}</a></li>}
          <li><Link href={related[0]}>{related[1]} →</Link></li>
          <li><Link href={`/projects#${work.id}`}>{name} in the project list →</Link></li>
        </ul>
      </nav>
      <Colophon cite={{ title: `${name}: ${headline}`, year, path: `/projects/${slug}` }} />
      <div className="onward">
        <CopySource citation={`Singh, A. (${year}). ${name}: ${headline} ${url}`} />
      </div>
    </article>
  )
}
