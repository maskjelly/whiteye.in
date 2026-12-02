import Link from "next/link"
import type { Metadata } from "next"
import { posts } from "@/lib/posts"
import { formatDate, toIso, yearOf } from "@/lib/dates"
import { JsonLd, PERSON_ID, SITE } from "@/lib/structured-data"

export const dynamic = "force-static"

const description =
  "Essays by Aaryan Singh on systems: storage durability, consensus, memory ordering, Byzantine fault tolerance, networks and a Rust URL shortener measured at 16.8M redirects per second."

export const metadata: Metadata = {
  title: "Writing",
  description,
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/feed.xml" } },
  openGraph: { title: "Writing · Aaryan Singh", description, url: `${SITE}/blog`, type: "website" },
  twitter: { title: "Writing · Aaryan Singh", description, card: "summary_large_image" },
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
          author: { "@id": PERSON_ID },
          publisher: { "@id": PERSON_ID },
          isPartOf: { "@id": `${SITE}/#website` },
          blogPost: posts.map((p) => ({
            "@type": "BlogPosting",
            "@id": `${SITE}/blog/${p.slug}#article`,
            url: `${SITE}/blog/${p.slug}`,
            headline: p.title,
            description: p.description,
            datePublished: toIso(p.date),
            dateModified: toIso(p.updated ?? p.date),
            author: { "@id": PERSON_ID },
          })),
        }}
      />
      <header className="page-header">
        <h1 className="page-title">Notes from the machine room</h1>
        <p className="page-intro">
          Long-form essays on infrastructure, storage, consensus and the places where systems fail. Every claim is
          tied to a source or to a check the reader can reproduce.
        </p>
        <p className="page-meta">
          {posts.length} essays, newest first. There is an <a href="/feed.xml">RSS feed</a>.
        </p>
      </header>

      <ol className="entry-list" reversed>
        {posts.map((post, i) => (
          <li key={post.slug} className="keyed">
            <p className="key entry-date">
              <time dateTime={toIso(post.date)}>
                {formatDate(post.date, { short: true, year: i === 0 || yearOf(post.date) !== yearOf(posts[i - 1].date) })}
              </time>{" "}
              <span className="min">{post.readingTime}</span>
            </p>
            <div className="gloss">
              <h2 className="entry-title">
                <Link className="quiet" href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="entry-description">{post.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}
