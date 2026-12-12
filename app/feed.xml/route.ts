import { profileImage } from "@/lib/profile"
import { articles, writingUpdated } from "../(site)/blog/article-metadata"
import { author, SITE } from "@/lib/structured-data"

export const dynamic = "force-static"

export function GET() {
  const items = articles
    .map(
      (article) => `    <item>
      <title>${escapeXml(article.headline)}</title>
      <link>${escapeXml(article.url)}</link>
      <guid isPermaLink="true">${escapeXml(article.url)}</guid>
      <description>${escapeXml(article.description)}</description>
      <pubDate>${new Date(article.datePublished).toUTCString()}</pubDate>
      <atom:updated>${article.dateModified}</atom:updated>
      <atom:link href="${escapeXml(article.encoding.contentUrl)}" rel="alternate" type="text/markdown" />
      <dc:creator>${escapeXml(author.name)}</dc:creator>
    </item>`
    )
    .join("\n")

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(author.name)} · Writing</title>
    <link>${SITE}/blog</link>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Long-form essays on infrastructure, storage, consensus and the parts of systems that break.</description>
    <language>en-us</language>
    <lastBuildDate>${writingUpdated.toUTCString()}</lastBuildDate>
    <image>
      <url>${profileImage.url}</url>
      <title>${escapeXml(author.name)} · Writing</title>
      <link>${SITE}/blog</link>
    </image>
${items}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  })
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}
