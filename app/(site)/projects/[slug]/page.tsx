import { CopySource } from "@/components/copy-source"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { author, JsonLd, projectList, SITE } from "@/lib/structured-data"
import { projects } from "@/lib/objects"
import { walkthroughFor } from "@/lib/walkthroughs"
import { ObjectPage } from "@/components/object-page"
import { Experiment } from "./experiment"
import { formPakkaStats } from "@/lib/formpakka"
import "./project.css"

function find(slug: string) {
  const project = projects.find(item => item.slug === slug)
  if (!project) notFound()
  const walkthrough = walkthroughFor(slug)
  return {
    project,
    walkthrough,
    headline: walkthrough?.headline ?? project.headline!,
    description: walkthrough?.description ?? `${project.title} by ${author.name}. ${project.description}`,
  }
}

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
// FormPakka shows its live catalogue totals.
export const revalidate = 1800
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { project: { title: name, slug }, headline, description } = find((await params).slug)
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

export default async function ProjectPage({ params }: Props) {
  const { project, walkthrough, headline, description } = find((await params).slug)
  const { title: name, slug, record, href, layout, tint } = project
  const url = `${SITE}/projects/${slug}`
  const stats = slug === "formpakka" ? await formPakkaStats() : null
  const repository = record?.url ?? (href.startsWith("http") ? href : undefined)
  const software = projectList().itemListElement.find(({ item }) => item.name === name)!.item
  const graph = [
    author, software,
    {
      "@type": "WebPage", "@id": url + "#page", url, name: `${name} · ${headline}`,
      author: { "@id": author["@id"] }, mainEntity: { "@id": software["@id"] },
      description, image: url + "/opengraph-image", inLanguage: "en",
      isPartOf: { "@id": SITE + "/#website" }, citation: [repository, record?.evidence].filter(Boolean),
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
    <ObjectPage image={project.image} layout={layout} tint={tint} parent={["/projects", "Projects"]} name={name} title={headline}
      byline={<><Link rel="author" href="/about">{author.name}</Link>{record && ` · ${record.stack}`}</>}>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />
      {walkthrough ? (
        <>
          <p>{walkthrough.intro}</p>
          <h2>{walkthrough.question}</h2>
          <p>{walkthrough.explanation}</p>
          <Experiment slug={walkthrough.slug} />
          <h2 id="results">{walkthrough.resultTitle}</h2>
          <p>{walkthrough.result}</p>
          <p>{walkthrough.caveat}</p>
        </>
      ) : project.paragraphs?.map(text => <p key={text}>{text}</p>)}
      {stats && (
        <p>
          Right now it tracks {stats.posts.toLocaleString("en-US")} government posts across {stats.notices.toLocaleString("en-US")} notices:{" "}
          {stats.vacancies.toLocaleString("en-US")} open vacancies, {stats.restricted.toLocaleString("en-US")} more in restricted posts
          and {stats.seats.toLocaleString("en-US")} apprenticeship seats, with {stats.upcoming.toLocaleString("en-US")} notices still to open.
        </p>
      )}
      <nav aria-label="Sources and further reading">
        {repository && <a href={repository}>{repository.includes("github.com") ? `${name} source` : "Project site"}</a>}
        {href.startsWith("/") && <Link href={href}>Download and details</Link>}
        {record?.evidence && <a href={record.evidence}>Benchmark report</a>}
        {record?.demo && <a href={record.demo}>{name === "rushort" ? "Service dashboard" : "Project site"}</a>}
        {walkthrough && <CopySource citation={`${author.name}. “${name} · ${headline}” whiteye.in. ${url}#results`} />}
        {walkthrough && <Link href={walkthrough.related[0]}>{walkthrough.related[1]}</Link>}
      </nav>
    </ObjectPage>
  )
}
