import { CopySource } from "@/components/copy-source"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { author, JsonLd, projectList, SITE } from "@/lib/structured-data"
import { walkthroughs, walkthroughFor } from "@/lib/walkthroughs"
import { Experiment } from "./experiment"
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
  const url = `${SITE}/projects/${slug}`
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
    <article className="walkthrough">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />
      <header>
        <Link href="/projects">Projects</Link> / {name}
        <h1 className="page-title">{headline}</h1>
        <Link rel="author" href="/about">{author.name}</Link> · {project.stack}
      </header>
      <p>{entry.intro}</p>
      <h2>{entry.question}</h2>
      <p>{entry.explanation}</p>
      <Experiment slug={slug} />
      <h2 id="results">{entry.resultTitle}</h2>
      <p>{entry.result}</p>
      <p>{entry.caveat}</p>
      <nav aria-label="Sources and further reading">
        <a href={project.url}>{name} source ↗</a>
        {project.evidence && <a href={project.evidence}>Benchmark report ↗</a>}
        {project.demo && <a href={project.demo}>{name === "rushort" ? "Live telemetry" : "Project site"} ↗</a>}
        <CopySource citation={`${author.name}. “${name} · ${headline}” whiteye.in. ${url}#results`} />
        <Link href={related[0]}>{related[1]} →</Link>
      </nav>
    </article>
  )
}
