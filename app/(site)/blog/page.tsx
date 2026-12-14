import { Writing } from "@/components/writing"
import { Colophon, Inscription } from "@/components/monolith"
import { corpus } from "@/lib/abstracts"

import type { Metadata } from "next"
import { articles, writingUpdated } from "./article-metadata"
import { author, JsonLd, SITE } from "@/lib/structured-data"
import "./blog.css"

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
  const revised = writingUpdated.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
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
      <header className="page-head">
        <hgroup>
          <Inscription>Writing.</Inscription>
          <p className="alias">Essays on the parts of systems that break.</p>
        </hgroup>
      </header>
      <p className="data corpus-data">
        Revised <time dateTime={writingUpdated.toISOString()}>{revised}</time> · {corpus.length} essays · <a href="/feed.xml">RSS</a>
      </p>
      <Writing />
      <Colophon cite={{ title: "Writing.", year: writingUpdated.getUTCFullYear(), path: "/blog" }} />
    </>
  )
}
