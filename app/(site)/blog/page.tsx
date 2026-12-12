import { Writing } from "@/components/writing"
import type { Metadata } from "next"
import { articles, writingUpdated } from "./article-metadata"
import { author, JsonLd, SITE } from "@/lib/structured-data"

export const dynamic = "force-static"

const description =
  "Aaryan Singh writes about storage durability, distributed consensus, memory ordering, networks and benchmarking a Rust URL shortener."

export const metadata: Metadata = {
  title: "Writing on systems and performance",
  description,
  alternates: { canonical: "/blog" },
  openGraph: { title: "Writing · Aaryan Singh", description, url: `${SITE}/blog`, siteName: author.name, type: "website" },
  twitter: { title: "Writing · Aaryan Singh", description, card: "summary_large_image", creator: "@aaryantwt" },
}

export default function BlogIndex() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          "@id": `${SITE}/blog#blog`,
          url: `${SITE}/blog`,
          name: "Writing · Aaryan Singh",
          description,
          inLanguage: "en",
          author,
          publisher: author,
          isPartOf: { "@id": `${SITE}/#website` },
          dateModified: writingUpdated.toISOString(),
          blogPost: articles,
        }}
      />
      <h1 className="page-title">Writing</h1>
      <p className="muted">
        Essays on infrastructure, storage, consensus and the parts of systems that break. <a href="/feed.xml">RSS</a>
      </p>
      <Writing />
    </>
  )
}
