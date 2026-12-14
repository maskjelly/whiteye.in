import Link from "next/link"
import type { ReactNode } from "react"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getPostMeta, posts } from "@/lib/posts"
import { getPostComponent } from "@/lib/post-components"
import { corpus } from "@/lib/abstracts"
import { shortDate } from "@/lib/dates"
import { Axis, Colophon, Inscription, MetaBlock } from "@/components/monolith"
import { CopySource } from "@/components/copy-source"
import { TableOfContents } from "@/components/table-of-contents"
import { author, JsonLd, SITE } from "@/lib/structured-data"
import { articleMetadata } from "../article-metadata"
import { prepareArticle } from "../prepare-article"
import "../blog.css"

export const dynamicParams = false

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = getPostMeta(slug)
  if (!post) return {}

  const article = articleMetadata(post)
  const images = [{ url: article.image, width: 1200, height: 630, type: "image/png", alt: `${post.title} by ${author.name}` }]
  return {
    title: post.title,
    authors: [{ name: author.name, url: author.url }],
    description: post.description,
    alternates: {
      canonical: article.url,
      types: { "text/markdown": article.encoding.contentUrl },
    },
    openGraph: {
      images,
      title: post.title,
      description: post.description,
      url: article.url,
      siteName: author.name,
      locale: "en_US",
      type: "article",
      authors: [author.url],
      publishedTime: article.datePublished,
      modifiedTime: article.dateModified,
      section: "Engineering",
    },
    twitter: {
      images,
      title: post.title,
      description: post.description,
      card: "summary_large_image",
      creator: "@aaryantwt",
    },
  }
}

// Cinzel's 1 looks like a capital I. Keep the figures in a benchmark title in Newsreader.
function EssayTitle({ title }: { title: string }) {
  if (!/\d/.test(title)) return <Inscription>{title}</Inscription>
  return (
    <h1 className="inscription inscription-title">
      {title.slice(0, -1).split(/(\d+(?:\.\d+)?)/).map((part, i) =>
        i % 2 ? <span key={i} className="title-number">{part}</span> : part
      )}
      <span className="stop">.</span>
    </h1>
  )
}

function Neighbours({ index }: { index: number }) {
  const entries = [
    { post: corpus[index - 1], rel: "prev", label: "← Previous" },
    { post: corpus[index + 1], rel: "next", label: "Next →" },
  ]
  return (
    <nav className="post-nav" aria-label="Neighbouring essays">
      <Axis tiles={3} seed="neighbours" />
      <ol className="ledger numbered" reversed>
        {entries.map(({ post, rel, label }) => post && (
          <li key={post.slug} value={post.number}>
            <span className="num" aria-hidden="true">{post.number}</span>
            <Link href={`/blog/${post.slug}`} rel={rel} className="entry">
              <small>{label}</small>
              <span className="name">{post.title}</span>
              <span className="abstract">{post.abstract}</span>
              <small><time dateTime={post.published}>{shortDate(post.date)}</time> · {post.readingTime}</small>
            </Link>
          </li>
        ))}
      </ol>
      <p className="onward">
        <Link href="/blog">← All writing</Link>
        <Link href="/">Home</Link>
      </p>
    </nav>
  )
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const index = corpus.findIndex(post => post.slug === slug)
  const post = corpus[index]
  const Content = getPostComponent(slug)
  if (!post || !Content) notFound()

  const minutes = parseInt(post.readingTime, 10)
  const article = articleMetadata(post)
  const { body, headings, metadata } = prepareArticle(Content(), article.url)

  const title = post.title.endsWith(".") ? post.title : post.title + "."
  const year = new Date(post.published).getUTCFullYear()
  const citation = `Singh, A. (${year}). ${title} ${article.url}`
  const rows: [string, ReactNode][] = [
    ["Essay", <Link key="index" href="/blog">{post.number} of {corpus.length}</Link>],
    ["Author", <Link key="author" href="/about" rel="author">{author.name}</Link>],
    ["Published", <time key="published" dateTime={article.datePublished}>{shortDate(post.date)}</time>],
  ]
  if (post.updated) rows.push(["Revised", <time key="revised" dateTime={article.dateModified}>{shortDate(post.updated)}</time>])
  rows.push(["Reading time", post.readingTime])

  return (
    <div className="essay">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              ...article,
              ...metadata,
              mainEntityOfPage: article.url,
              publisher: author,
              isPartOf: { "@id": `${SITE}/blog#blog`, "@type": "Blog", url: `${SITE}/blog`, name: "Writing" },
              inLanguage: "en",
              isAccessibleForFree: true,
              timeRequired: Number.isFinite(minutes) ? `PT${minutes}M` : undefined,
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Writing", item: `${SITE}/blog` },
                { "@type": "ListItem", position: 2, name: post.title, item: article.url },
              ],
            },
          ],
        }}
      />
      <div className="read-progress" aria-hidden="true" />
      <header className="page-head" data-long>
        <EssayTitle title={title} />
        <Axis tiles={3} seed={post.slug} />
      </header>
      <section className="essay-front" aria-labelledby="abstract">
        <MetaBlock rows={rows} />
        <p className="section-head" id="abstract">Abstract</p>
        <p className="essay-abstract">{post.abstract}</p>
      </section>

      <div className="post-layout">
        <TableOfContents key={slug} headings={headings} />
        {body}
      </div>

      <footer className="essay-end">
        <Neighbours index={index} />
        <Colophon cite={{ title, year, path: `/blog/${post.slug}` }} />
        <div className="onward">
          <CopySource citation={citation} />
          <a href={`/blog/${post.slug}/article.md`} type="text/markdown" rel="alternate">Markdown</a>
        </div>
      </footer>
    </div>
  )
}
