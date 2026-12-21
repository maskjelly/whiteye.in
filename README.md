# whiteye.in

Aaryan’s portfolio, systems essays and inbox. Built with Next.js, React and TypeScript, deployed on Vercel.

## Design

- The homepage opens with the name over a rising eye (`components/iris.tsx`). Its strands are drawn from the last year of GitHub contributions, clockwise from a year ago, longer and brighter on busier days. The pupil opens on load and follows the pointer, and stays still with reduced motion. The eye is decorative; the contribution total is plain text under Open source.
- The [shortcut pad](docs/artwork.md) at `/play`, the XP desktop at `/xp` and `/oracle` are not linked from the site or listed in the sitemap. Press T for theme, M for music, G for Star Trails, R for a random essay, K for the terminal or X for Windows XP.
- Music turns the board into six notes on A S D F G H. Press L to loop your playing over eight steps. Press L again to clear the loop and Escape to stop. No microphone access is needed.
- Star Trails offers three classic boards and a daily challenge that changes at midnight in Assam. The browser stores completion locally.
- In Terminal, type `ask` for sourced topics, `ask linkme` for a specific answer, or use ↑ and ↓ to revisit commands.
- Music starts on request. The X player at `/card` respects reduced motion.
- Public content is prerendered. The site serves Mona Sans and Pixelify Sans locally.
- Site styles live in `app/(site)/site.css`, `play/play.css` and `components/keypad.css`. The article reader and shared defaults live in `app/globals.css`.

## Search and agent discovery

- The homepage biography, projects, essays and achievements render without JavaScript. GitHub activity refreshes every 30 minutes. If GitHub is unavailable, the calendar uses the dated snapshot in `lib/github-calendar.json` and repository totals are omitted. The coding usage section at `/now` labels its sample week when live usage is unavailable.
- The homepage and résumé use ProfilePage, Person and ItemList structured data. The public identity is `https://whiteye.in/#person`. The About page and FAQPage markup both read `lib/profile.ts`.
- The first experience entry in `lib/resume-data.json` is the current job. Update the narrative summary, FAQ and PDF when changing it.
- `/profile.json`, `/llms.txt`, `/llms-full.txt` and `/resume.txt` are generated from the shared profile. The MCP tool `get_profile` returns the same text as `/resume.txt`. The read-only `get_answer` tool accepts a question ID such as `linkme` and returns its answer, permalink, date and sources. Agents can use `resources/list` and `resources/read` for the JSON profile, résumé and each essay.
- The three featured projects have interactive walkthroughs under `/projects/`. Each explanation is readable without JavaScript. Essays expose section links and references in the initial HTML and structured data.
- Run `node scripts/check-profile.mjs http://localhost:3000` against a local production build to verify crawler responses, metadata, images, visible answers, citations, sitemap, RSS, Markdown and MCP resources. This check sends no inbox messages.
- Security headers, no `X-Powered-By`, long cache lifetimes for text and static assets.

## Routes

| Route | What |
| --- | --- |
| `/` | Name and eye, short statement, highlights, experience, writing, projects and open source |
| `/about` | Profile questions with permanent links and sources |
| `/profile.json` | Public profile with employer, experience, awards, projects, answers and links |
| `/projects` | Project archive with source links, demos and benchmarks |
| `/resume` | Full résumé (`components/resume.tsx`) and downloadable PDF |
| `/contact` | Message form (works without JavaScript) |
| `/inbox` | Private: read and delete messages. Sign in with `INBOX_TOKEN` |
| `/api/inbox` | `POST` a message (JSON, form or plain text); `GET` returns usage, or the messages with `Authorization: Bearer $INBOX_TOKEN` |
| `/mcp` | Stateless MCP server (Streamable HTTP, JSON responses): `get_profile`, `send_message` |
| `/blog`, `/blog/[slug]` | Essays, with reading progress, table of contents and prev/next |
| `/blog/[slug]/article.md` | Markdown from the same JSX, with code, references and captions. The original HTML has the diagrams. |
| `/now`, `/uses` | Current work; hardware and stack |
| `/plain-corners`, `/oracle`, `/telemetry` | Project pages |
| `/xp`, `/xp/blog` | Pixel-art Windows XP desktop and reader with shared day and night settings |

Content lives in `lib/resume-data.json` (profile, experience, projects, highlights), `lib/contributions.json`, `lib/work-items.ts`, `lib/project-items.ts` and `content/posts`. Styles are in `app/globals.css` (tokens at the top).

## Inbox

Messages are stored in Neon Postgres (project `whiteye-inbox`, table `messages`). Code: `lib/inbox.ts`. Environment variables:

- `DATABASE_URL`: Neon connection string.
- `INBOX_TOKEN`: the secret for `/inbox` and `GET /api/inbox`.

Limits: 10 messages per IP per hour (per server instance) and 300 per hour site-wide. Agents find the inbox through `/llms.txt`, `/llms-full.txt`, the JSON-LD `contactPoint` and `/contact`.

## Résumé

`/resume` includes experience, projects, open source, skills and education. It has canonical metadata, Person/ProfilePage structured data, a dedicated social image, print styles and a downloadable one-page PDF. `/resume.txt` serves plain text without JavaScript; `/llms.txt` links the public sources. Robots allows crawling and the sitemap includes `/resume`.

The profile, text route, home page and `llms-full.txt` share `lib/resume-data.json`. Product and retrieval evidence was checked on October 5, 2026. Contribution counts are unchanged; the star snapshot remains dated October 2. The instantKV entry covers the source MVP, BM25 search, native OpenCode MCP, five full retrieval datasets and a separate GPT-6 Luna QA evaluation. The home page, work folder and now page link to the profile.

Regenerate the one-page PDF after profile changes with `python3 scripts/build-resume.py` (requires `reportlab`, `pypdf`, `fonttools` and `brotli`). It reads the same profile, embeds fonts, and checks page count, key text and project links. Render the result and inspect it before publishing.

## Development

```sh
bun install
bun run dev
```

Open http://localhost:3000. The XP desktop at `/xp` lives in `components/xp-desktop.tsx`, its content in `components/xp-apps.tsx`, and its styles in `app/xp.css` and `app/(xp)/valley.css`. Games use `components/xp-games.tsx`, `lib/xp-games.ts`, and `app/games.css`.

Work history and projects are maintained in `lib/work-items.ts` and `lib/project-items.ts`. Essays live in `content/posts` and ship in two reading experiences: the plain reader-facing blog at `/blog` (`app/(site)/blog`) and the desktop-window version at `/xp/blog` (`app/(xp)/xp/blog`). Both render the same components from `lib/post-components.ts`; `/blog` is canonical in page metadata, the sitemap, and the RSS feed. The now page is `app/(site)/now/page.tsx`.

## Live service analytics

[whiteye.in/telemetry](https://whiteye.in/telemetry) is a dedicated analytics workspace with:

- Live request throughput, cumulative counters, non-error response percentage, and stored links.
- Requests, redirects, and errors charts with 1-, 2-, and 5-minute windows, sample inspection, averages, and peaks.
- Host memory, system load, CPU information, and service uptime.
- Pause/resume, CSV export, and explicit loading/disconnection states.
- A URL-shortening playground with server-held credentials and a 10-links/hour per-IP limit.

Charts retain up to five minutes of samples in the current browser session; they are not persisted historical analytics. The demo backend runs continuous synthetic benchmark traffic, so these counters are not organic visitor counts. Non-error response percentage is derived from request and 4xx/5xx counters; it is not an uptime SLA.

Implementation: `app/telemetry/page.tsx` and `app/telemetry/telemetry.css`. `app/api/shorten` creates links; `app/s/[code]` resolves redirects through the backend.

Configuration:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_RUSHORT_BASE` | Browser-accessible backend base for metrics and host data; requires CORS. |
| `RUSHORT_BASE` | Server-side backend base for shortening and resolving links. |
| `RUSHORT_API_KEY` | Server-only write credential; never use a `NEXT_PUBLIC_` prefix. |

The default backend base is `https://45.196.196.251/rushort`. The playground returns an explicit unavailable response when its server-side key is missing.

## Checks

```sh
bun test
bun run build
```

Tests cover public crawler access, Star Trails solutions, first-click safety, flags, flood reveal, wins and losses, dealing, stock recycling, legal card moves, hints, Solitaire completion, browser URL validation, and navigation history.

## Assets

Wallpaper and icon credits are in `public/xp/credits.txt`. The reference asset license is included in `public/xp/ASSET-LICENSE.txt`.


Arrival uses the standard published `@arrival/next` integration. `middleware.ts` exports the package middleware; the root layout includes its browser component. No copied reporter or custom check-in endpoint is used.

Vercel Production settings: `NEXT_PUBLIC_ARRIVAL_URL`, `NEXT_PUBLIC_ARRIVAL_SITE_ID` and private `ARRIVAL_INGEST_KEY`, supplied by the customer setup screen. Questions and entry behavior are managed in Whiteye's private workspace. The middleware handles discovery, forms/URL answers, clearance and background reporting. Search indexers and unknown clients are observed; outages fail open.

## Visitor analytics

First-party and cookieless. `components/analytics.tsx` posts each page view to `/api/hit`, which counts it in a Redis REST store (Upstash). A visitor is a daily-rotating hash of IP and user agent; neither is stored. Known bots are skipped.

Vercel settings: `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`), plus `ANALYTICS_KEY`. The dashboard is at `/stats?key=<ANALYTICS_KEY>` and returns 404 without the key. Without the store variables nothing is recorded.
