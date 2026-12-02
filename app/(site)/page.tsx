import Link from "next/link"
import type { Metadata } from "next"
import profile from "@/lib/resume-data.json"
import contributions from "@/lib/contributions.json"
import { projectItems } from "@/lib/project-items"
import { currentRole } from "@/lib/work-items"
import { posts } from "@/lib/posts"
import { formatDate, toIso, yearOf } from "@/lib/dates"
import { ANIMATED_SOCIAL_IMAGE, HOME_SOCIAL_IMAGE, JsonLd, person, PERSON_ID, SITE } from "@/lib/structured-data"
import { getLiveStats, GITHUB_USER, type ContributionDay } from "@/lib/live"
import { getUsage, compact } from "@/lib/usage"
import { BASELINE, CACHE_SHARE, DAILY_MEAN } from "@/lib/token-estimate"
import { LocalClock, RelativeTime } from "@/components/live-widgets"

export const revalidate = 1800

const description =
  "Aaryan Singh is a software engineer from Assam, India, working remotely. He is the founding engineer at LinkMe, the creator platform for consumers and businesses, and was previously founding engineer at ReferRush and an early engineer at Extraordinary. Part-time maintainer of Atuin, Podman Desktop and WebTUI. Reproducible benchmarks and essays on systems."

export const metadata: Metadata = {
  title: { absolute: "Aaryan Singh · Remote software engineer from India, Rust and AI agents" },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Aaryan Singh · Remote software engineer from India, Rust and AI agents",
    description,
    url: SITE,
    type: "profile",
    firstName: "Aaryan",
    lastName: "Singh",
    username: "maskjelly",
    images: [ANIMATED_SOCIAL_IMAGE, HOME_SOCIAL_IMAGE],
  },
  twitter: {
    title: "Aaryan Singh · Remote software engineer from India, Rust and AI agents", description,
    site: "@aaryantwt",
    creator: "@aaryantwt",
    // Player card: X frames /card inside the post, so the animation plays there. The image is the still it shows first.
    card: "player",
    players: [{ playerUrl: `${SITE}/card`, streamUrl: "", width: 1200, height: 630 }],
    images: [HOME_SOCIAL_IMAGE],
  },
}

const takes: React.ReactNode[] = [
  "SQLite is a perfectly sound production database.",
  "Every distributed system is a log with opinions.",
  "A claim without a benchmark is an opinion.",
  <><code>fsync()</code> is a promise, and storage does not always keep it.</>,
  <>The best memory for an agent is one you can read with <code>grep</code>.</>,
  "Rewrite it in Rust, but profile it first.",
  "Ship the plain version first; refine it afterwards.",
  "A retry without an idempotency key is merely optimism.",
]

// Three of the résumé's highlights. Measured results are kept on the résumé and in the essays.
const storyTitles = ["Hacked rice.edu at 17.", "Hacked into Waterloo’s GPU cluster.", "Founding Engineer @ ReferRush."]
const stories = storyTitles.flatMap((title) => profile.highlights.filter((h) => h.title.trim() === title))

const work = [
  { ...currentRole, description: `${currentRole.role[0].toUpperCase()}${currentRole.role.slice(1)}. ${currentRole.description}` },
  ...projectItems,
]

const MERGED_SEARCH = "https://github.com/search?q=author%3Amaskjelly+is%3Apr+is%3Amerged+-user%3Amaskjelly&type=pullrequests"

const fmt = (n: number | null | undefined) => (n == null ? "—" : n.toLocaleString("en-US"))

/** "a, b and c" */
function sentenceList(parts: string[]) {
  return parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`
}

function Heatmap({ days }: { days: ContributionDay[] }) {
  const offset = days.length ? new Date(`${days[0].date}T00:00:00Z`).getUTCDay() : 0
  return (
    <div className="heatmap" role="img" aria-label="GitHub contributions over the last year, one square a day">
      {Array.from({ length: offset }, (_, i) => (
        <span key={`pad-${i}`} className="hm-cell hm-pad" />
      ))}
      {days.map((d) => (
        <span key={d.date} className={`hm-cell hm-${d.level}`} title={`${d.count} on ${d.date}`} />
      ))}
    </div>
  )
}

export default async function HomePage() {
  const [live, usage] = await Promise.all([getLiveStats(), getUsage()])

  const langTotal = Math.max(1, live.languageTotal)
  const languages = live.languages.map((l) => `${Math.round((l.count / langTotal) * 100)}% ${l.name}`)

  // Upstream repositories, most-starred first.
  const upstream = [...contributions.repositories].sort((x, y) => y.stars - x.stars).slice(0, 6)

  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      person(),
      {
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        url: SITE,
        name: "Aaryan Singh",
        description,
        inLanguage: "en",
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE}/#page`,
        url: SITE,
        name: "Aaryan Singh · Remote software engineer from India, Rust and AI agents",
        description,
        dateModified: profile.updated,
        isPartOf: { "@id": `${SITE}/#website` },
        mainEntity: { "@id": PERSON_ID },
        inLanguage: "en",
      },
      {
        "@type": "ItemList",
        name: "Software projects by Aaryan Singh",
        itemListElement: profile.projects.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "SoftwareSourceCode",
            name: p.name,
            codeRepository: p.url,
            description: p.description,
            programmingLanguage: p.stack.split(",")[0].trim(),
            author: { "@id": PERSON_ID },
          },
        })),
      },
    ],
  }

  return (
    <div className="home">
      <JsonLd data={structured} />

      <h1 className="page-title is-name">Aaryan Singh</h1>
      <div className="prose-mono">
        <p>
          I am a software engineer based in Assam, in the north-east of India, and I work remotely.
        </p>
        <p>
          My interest lies in products used by a great many people at once, and in the engineering beneath them:
          storage, concurrency and latency under load. At present I am the founding engineer at{" "}
          <a href={currentRole.href} rel="noopener">LinkMe</a>, the creator platform for consumers and businesses.
          Before this I built memory and runtime systems for AI agents in Rust; that work is set out below.
        </p>
        <p>
          I hold that a figure is worth quoting only if it can be reproduced, so nearly every number on this page
          links to the benchmark or pull request behind it. For more, see{" "}
          <Link href="/now">what I am doing now</Link>, or a few <Link href="/about">short answers</Link> to the
          questions I am most often asked.
        </p>
      </div>
      <p className="link-row">
        <a href={`mailto:${profile.email}`}>Get in touch</a>
        <a href="https://github.com/maskjelly" rel="noopener">GitHub</a>
        <Link href="/blog">Read the essays</Link>
      </p>

      <section className="home-section" id="projects" aria-labelledby="projects-title">
        <h2 className="section-title" id="projects-title">Selected work</h2>
        <ul className="rows">
          {work.map((p) => (
            <li key={p.title} className="keyed run-in">
              <span className="key">
                {p.href?.startsWith("/") ? (
                  <Link href={p.href}>{p.title}</Link>
                ) : (
                  <a href={p.href} rel="noopener">{p.title}</a>
                )}
              </span>
              <span className="gloss">{p.description}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" id="writing" aria-labelledby="writing-title">
        <h2 className="section-title" id="writing-title">Writing</h2>
        <ul className="entry-list compact">
          {posts.map((p, i) => (
            <li key={p.slug} className="keyed">
              <time className="key entry-date" dateTime={toIso(p.date)}>
                {formatDate(p.date, { short: true, year: i === 0 || yearOf(p.date) !== yearOf(posts[i - 1].date) })}
              </time>
              <Link className="quiet gloss" href={`/blog/${p.slug}`}>{p.title}</Link>
            </li>
          ))}
        </ul>
        <p className="link-row">
          <Link href="/blog">All essays, with summaries</Link>
          <a href="/feed.xml">RSS</a>
        </p>
      </section>

      <section className="home-section" id="open-source" aria-labelledby="open-source-title">
        <h2 className="section-title" id="open-source-title">Open source</h2>
        <p className="section-note">
          {contributions.totalMerged} pull requests merged across {contributions.repositoryCount} repositories. Each
          name below links to the accepted work, and <a href={MERGED_SEARCH} rel="noopener">the full list</a> is on
          GitHub.
        </p>
        <ul className="rows">
          {upstream.map((r) => (
            <li key={r.repository} className="keyed run-in">
              <span className="key">
                <a href={r.mergedUrl} rel="noopener">{r.displayName}</a>
              </span>
              <span className="gloss">
                {r.detail}. <span className="meta">{compact(r.stars)} stars</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" id="live" aria-labelledby="live-title">
        <h2 className="section-title" id="live-title">Activity</h2>
        {live.contributions ? (
          <figure className="figure">
            <Heatmap days={live.contributions.days} />
            <figcaption className="caption">
              Contributions on <a href={`https://github.com/${GITHUB_USER}`} rel="noopener">GitHub</a>, one square a
              day for the past year: {fmt(live.contributions.total)} in all
              {live.contributions.best && <>, {live.contributions.best.count} on the best day</>}, and a current run
              of {live.contributions.streak} days. Drawn from my public profile and refreshed every half hour; synced{" "}
              <RelativeTime iso={live.fetchedAt} />.
            </figcaption>
          </figure>
        ) : (
          <p>
            The contribution graph is unavailable right now. <a href={`https://github.com/${GITHUB_USER}`} rel="noopener">See it on GitHub</a>.
          </p>
        )}
        <p>
          {languages.length
            ? `By repository, my public code is ${sentenceList(languages)}.`
            : "My public code is chiefly Rust, with TypeScript where the product calls for it."}{" "}
          {usage ? (
            <>
              Token spend: {compact(usage.today.tokens)} today and {compact(usage.last30.tokens)} over the last 30
              days, about ${fmt(Math.round(usage.last30.cost))} at API prices
              {usage.topModel ? `, mostly ${usage.topModel}` : ""}; updated <RelativeTime iso={usage.updatedAt} />.
            </>
          ) : (
            <>
              Token spend, modelled on my last {BASELINE.days} days in Claude Code and Codex:{" "}
              {compact(BASELINE.processed)} tokens in all, roughly {compact(DAILY_MEAN)} a day, of which{" "}
              {Math.round(CACHE_SHARE * 100)}% were cache reads and {compact(BASELINE.output)} were output.
            </>
          )}
        </p>
      </section>

      <section className="home-section" id="beliefs" aria-labelledby="beliefs-title">
        <h2 className="section-title" id="beliefs-title">Convictions</h2>
        <ul className="rows plain maxims">
          {takes.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      </section>

      <section className="home-section" id="stories" aria-labelledby="stories-title">
        <h2 className="section-title" id="stories-title">A few stories</h2>
        <div className="stories">
          {stories.map((h) => (
            <p key={h.title}>
              <span className="run-in-head">
                {"url" in h && h.url ? <a className="quiet" href={h.url} rel="noopener">{h.title.trim()}</a> : h.title.trim()}
              </span>{" "}
              {h.detail}
            </p>
          ))}
        </div>
      </section>

      <section className="home-section" id="contact" aria-labelledby="contact-title">
        <h2 className="section-title" id="contact-title">Correspondence</h2>
        <p>
          Email is the surest way to reach me: <a href={`mailto:${profile.email}`}>{profile.email}</a>. I read
          every message, and reports of storage faults are especially welcome.
          <LocalClock before=" It is " after=" here in Assam." />
        </p>
        <p className="link-row">
          <a href="https://github.com/maskjelly" rel="noopener">GitHub</a>
          <a href="https://x.com/aaryantwt" rel="noopener">X</a>
          <Link href="/uses">Uses</Link>
          <Link href="/resume">Résumé</Link>
          <a href="/feed.xml">RSS</a>
        </p>
      </section>
    </div>
  )
}
