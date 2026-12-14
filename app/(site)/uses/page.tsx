import { profileImage } from "@/lib/profile"
import profile from "@/lib/resume-data.json"
import Link from "next/link"
import type { Metadata } from "next"
import { JsonLd, PERSON_ID, SITE } from "@/lib/structured-data"
import { Axis, Colophon, Inscription, MetaBlock, SectionHead } from "@/components/monolith"
import "../profile.css"

export const dynamic = "force-static"

const description = "The hardware, editor, terminal and stack Aaryan Singh actually uses day to day."

export const metadata: Metadata = {
  title: "Uses",
  description,
  alternates: { canonical: "/uses" },
  openGraph: { images: [profileImage], title: "Uses · Aaryan Singh", description, url: `${SITE}/uses`, type: "website" },
  twitter: { images: [profileImage], title: "Uses · Aaryan Singh", description, card: "summary_large_image" },
}

type UseItem = {
  category: string
  items: { name: string; note: string }[]
}

const setup: UseItem[] = [
  {
    category: "Hardware",
    items: [
      { name: "MacBook Pro 16″ M4 Pro", note: "14-core CPU, 20-core GPU, 24 GB. Also the benchmark box for instantKV." },
      { name: "Keychron K1", note: "Low-profile mechanical." },
      { name: "Logitech MX Master 3S", note: "Quiet clicks, infinite scroll." },
    ],
  },
  {
    category: "Editor and terminal",
    items: [
      { name: "Neovim", note: "My editor." },
      { name: "Ghostty", note: "Fast and native." },
      { name: "tmux", note: "Always running." },
      { name: "fish", note: "Sane defaults." },
    ],
  },
  {
    category: "Dev tools",
    items: [
      { name: "git", note: "Version control." },
      { name: "Bun", note: "The JS/TS default." },
      { name: "Next.js", note: "This site." },
      { name: "tldraw, pen and paper", note: "For working through a design." },
    ],
  },
  {
    category: "The stack I reach for",
    items: [
      { name: "TypeScript", note: "The default." },
      { name: "Rust", note: "When it should stay correct." },
      { name: "Postgres", note: "Reliable software." },
      { name: "Cloudflare", note: "Workers, R2, Pages." },
    ],
  },
]

const slug = (category: string) => category.toLowerCase().replace(/[^a-z]+/g, "-")
const count = setup.reduce((sum, group) => sum + group.items.length, 0)

export default function UsesPage() {
  let number = 0
  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          url: `${SITE}/uses`,
          name: "Uses · Aaryan Singh",
          description,
          about: { "@id": PERSON_ID },
          isPartOf: { "@id": `${SITE}/#website` },
          inLanguage: "en",
        }}
      />
      <header className="page-head">
        <hgroup>
          <Inscription>The tools.</Inscription>
          <p className="alias">The things I reach for, and why.</p>
        </hgroup>
        <Axis tiles={3} seed="uses" />
      </header>
      <div className="shaft">
        {setup.map((group, i) => {
          const first = number + 1
          return (
            <section key={group.category} id={slug(group.category)} aria-labelledby={`${slug(group.category)}-head`}>
              {i === 0 && <MetaBlock revised={profile.updated} rows={[["Entries", count]]} />}
              <SectionHead id={`${slug(group.category)}-head`} tiles={i === 0 ? 0 : 3}>{group.category}</SectionHead>
              <ol className="inventory ledger numbered" start={first}>
                {group.items.map(item => (
                  <li key={item.name}>
                    <span className="num" aria-hidden="true">{++number}</span>
                    <div className="entry pair">
                      <span className="name">{item.name}</span>
                      <span className="note">{item.note}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )
        })}
        <p className="onward">
          <Link href="/now">What I’m doing now</Link>
          <Link href="/about">More about me</Link>
        </p>
        <Colophon cite={{ title: "The tools.", year: new Date(profile.updated).getUTCFullYear(), path: "/uses" }}>
          This site is built with Next.js and Bun. <a href="https://github.com/maskjelly/whiteye.in">The source is public.</a>
        </Colophon>
      </div>
    </article>
  )
}
