import { walkthroughs } from "@/lib/walkthroughs"
import type { MetadataRoute } from "next"
import { articles, writingUpdated } from "./(site)/blog/article-metadata"
import profile from "@/lib/resume-data.json"
import { SITE } from "@/lib/structured-data"

export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  const profileDate = new Date(profile.updated)

  // Only publish lastmod when the page has a source date. The XP reader and
  // Markdown copies share the canonical HTML articles below.
  return [
    { url: SITE, lastModified: writingUpdated > profileDate ? writingUpdated : profileDate },
    ...["about", "projects", "resume", "now"].map(path => ({
      url: `${SITE}/${path}`,
      lastModified: profileDate,
    })),
    ...["contact", "play", "plain-corners", "uses", "telemetry", "oracle", "xp", "crawler-guide"].map(path => ({
      url: `${SITE}/${path}`,
    })),
    { url: `${SITE}/blog`, lastModified: writingUpdated },
    ...walkthroughs.map(({ slug }) => ({ url: `${SITE}/projects/${slug}` })),
    ...articles.map(({ url, dateModified }) => ({ url, lastModified: dateModified })),
  ]
}
