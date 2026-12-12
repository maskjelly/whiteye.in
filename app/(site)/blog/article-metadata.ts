import { posts, type PostMeta } from "@/lib/posts"
import { author, SITE } from "@/lib/structured-data"

// The canonical HTML, Markdown export, social card and feed use the same identity.
export function articleMetadata(post: PostMeta) {
  const url = `${SITE}/blog/${post.slug}`
  return {
    "@type": ["BlogPosting", "TechArticle"],
    "@id": `${url}#article`,
    url,
    headline: post.title,
    description: post.description,
    datePublished: new Date(`${post.date} UTC`).toISOString(),
    dateModified: new Date(`${post.updated ?? post.date} UTC`).toISOString(),
    image: `${url}/opengraph-image?v=railway`,
    encoding: {
      "@type": "MediaObject",
      encodingFormat: "text/markdown",
      contentUrl: `${url}/article.md`,
    },
    author,
  }
}

export const articles = posts.map(articleMetadata)
export const writingUpdated = new Date(Math.max(...articles.map(article => Date.parse(article.dateModified))))
