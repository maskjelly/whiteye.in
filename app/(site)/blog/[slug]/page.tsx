import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getPostMeta, posts } from "@/lib/posts"
import { getPostComponent } from "@/lib/post-components"
import { TableOfContents } from "@/components/table-of-contents"
import { author, JsonLd, SITE } from "@/lib/structured-data"
import { articleMetadata } from "../article-metadata"
import { prepareArticle } from "../prepare-article"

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

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = getPostMeta(slug)
  const Content = getPostComponent(slug)

  if (!post || !Content) {
    notFound()
  }

  const index = posts.findIndex((p) => p.slug === slug)
  const prev = index > 0 ? posts[index - 1] : null
  const next = index < posts.length - 1 ? posts[index + 1] : null
  const minutes = parseInt(post.readingTime, 10)
  const article = articleMetadata(post)
  const { body, headings, metadata } = prepareArticle(Content(), article.url)

  return (
    <div>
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
      <header className="page-header animate-fade-in-up">
        <p className="page-kicker">
          <Link href="/blog">Writing</Link>
        </p>
        <h1 className="page-title">{post.title}</h1>
        <p className="page-meta">
          <Link href="/about" rel="author">{author.name}</Link> ·{" "}
          <time dateTime={article.datePublished}>{post.date}</time> · {post.readingTime} read
          {post.updated && (
            <>
              {" "}· updated <time dateTime={article.dateModified}>{post.updated}</time>
            </>
          )}
          {" "}· <a href={`/blog/${post.slug}/article.md`} type="text/markdown" rel="alternate" className="back-link">Markdown</a>
        </p>
      </header>

      <div className="post-layout">
        <div className="post-content min-w-0">
          {body}

          <nav className="back-row post-nav" aria-label="Neighbouring essays">
            {prev ? (
              <Link href={`/blog/${prev.slug}`} rel="prev" className="post-nav-link">
                <span className="entry-meta">← Previous</span>
                <span className="entry-name">{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={`/blog/${next.slug}`} rel="next" className="post-nav-link next">
                <span className="entry-meta">Next →</span>
                <span className="entry-name">{next.title}</span>
              </Link>
            ) : (
              <span />
            )}
          </nav>

          <div className="back-row" style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
            <Link href="/blog" className="back-link">← All writing</Link>
            <Link href="/" className="back-link">Home</Link>
          </div>
        </div>

        <TableOfContents key={slug} headings={headings} />
      </div>
    </div>
  )
}
