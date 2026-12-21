import { profileImage } from "@/lib/profile"
import type { Metadata } from "next"
import { JsonLd, PERSON_ID, SITE } from "@/lib/structured-data"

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
      { name: "MacBook Pro 16″ M4 Pro", note: "14-core CPU, 20-core GPU, 24 GB. Also the benchmark machine for instantKV." },
      { name: "Keychron K1", note: "Low-profile mechanical keyboard." },
      { name: "Logitech MX Master 3S", note: "Mouse." },
    ],
  },
  {
    category: "Editor and terminal",
    items: [
      { name: "Neovim", note: "Editor." },
      { name: "Ghostty", note: "Terminal." },
      { name: "tmux", note: "Persistent sessions." },
      { name: "fish", note: "Shell." },
    ],
  },
  {
    category: "Dev tools",
    items: [
      { name: "git", note: "Version control." },
      { name: "Bun", note: "JavaScript runtime and package manager." },
      { name: "Next.js", note: "Web applications, including this site." },
      { name: "tldraw, pen and paper", note: "Where system designs start." },
    ],
  },
  {
    category: "Stack",
    items: [
      { name: "TypeScript", note: "Product and web work." },
      { name: "Rust", note: "Systems where correctness and speed matter." },
      { name: "Postgres", note: "Primary database." },
      { name: "Cloudflare", note: "Workers, R2, Pages." },
    ],
  },
]

export default function UsesPage() {
  return (
    <>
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
      <header className="page-header">
        <h1 className="page-title">Tools</h1>
        <p className="page-intro">The hardware and software I work with every day.</p>
      </header>

      <div>
        {setup.map((group) => (
          <section key={group.category} className="uses-group">
            <h2 className="section-title">{group.category}</h2>
            <div className="uses-list">
              {group.items.map((item) => (
                <div key={item.name} className="uses-row">
                  <span className="uses-name">{item.name}</span>
                  <span className="uses-note">{item.note}</span>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
