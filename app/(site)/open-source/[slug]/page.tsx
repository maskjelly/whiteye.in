import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ObjectPage } from "@/components/object-page"
import { openSource } from "@/lib/objects"
import { author, JsonLd, SITE } from "@/lib/structured-data"
import contributions from "@/lib/contributions.json"
import "../../projects/[slug]/project.css"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => openSource.map(({ slug }) => ({ slug }))

const find = async (params: Props["params"]) => {
  const { slug } = await params
  return openSource.find(repo => repo.slug === slug) ?? notFound()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { displayName, detail, path } = await find(params)
  const title = `${displayName} · open source by ${author.name}`
  const description = `${author.name}’s merged pull requests in ${displayName}. ${detail}.`
  const url = SITE + path
  const images = [{ url: url + "/opengraph-image", alt: title, width: 1200, height: 630, type: "image/png" }]
  return {
    title: { absolute: title }, description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images, type: "website", siteName: author.name },
    twitter: { title, description, images, card: "summary_large_image", creator: "@aaryantwt" },
  }
}

export default async function ContributionPage({ params }: Props) {
  const { displayName, about, detail, prs, url: source, mergedUrl, stars, image, site, path } = await find(params)
  const url = SITE + path
  return (
    <ObjectPage image={image} layout="site" parent={["/projects#open-source", "Open source"]} name={displayName} title={displayName}
      byline={`Contributor · ${stars.toLocaleString("en-US")} GitHub stars in ${new Date(contributions.checked).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}`}>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebPage", "@id": url + "#page", url, name: `${author.name}’s work on ${displayName}`,
        author: { "@id": author["@id"] }, description: detail, inLanguage: "en",
        isPartOf: { "@id": SITE + "/#website" }, citation: prs.map(pr => pr.url),
      }} />
      <p>{about} I’m a contributor, not the author.</p>
      <h2>What I changed</h2>
      <ul className="pulls">
        {prs.map(pr => (
          <li key={pr.url}><a href={pr.url}>{pr.title.replace(/^\w+(\([\w-]+\))?: /, "").replace(/^./, c => c.toUpperCase()).replaceAll("`", "")}</a></li>
        ))}
      </ul>
      <nav aria-label="Sources">
        {site && <a href={site}>{new URL(site).hostname}</a>}
        <a href={source}>{displayName} on GitHub</a>
        <a href={mergedUrl}>My merged pull requests</a>
      </nav>
    </ObjectPage>
  )
}
