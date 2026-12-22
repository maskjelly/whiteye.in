import { openSource, projects } from "@/lib/objects"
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
    ...["contact", "plain-corners", "uses", "telemetry"].map(path => ({
      url: `${SITE}/${path}`,
    })),
    { url: `${SITE}/blog`, lastModified: writingUpdated },
    ...[...projects, ...openSource].map(({ path }) => ({ url: SITE + path })),
    ...articles.map(({ url, dateModified }) => ({ url, lastModified: dateModified })),
  ]
}
