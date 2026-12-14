import { profileImage } from "@/lib/profile"
import profile from "@/lib/resume-data.json"
import type { Metadata } from "next"
import { LocalClock } from "@/components/live-widgets"
import { Axis, Colophon, Inscription, MetaBlock } from "@/components/monolith"
import "../profile.css"

const description = "Leave Aaryan Singh a message, by email or with the form on this page."

export const metadata: Metadata = {
  title: "Contact",
  description,
  twitter: { images: [profileImage], title: "Contact · Aaryan Singh", description, card: "summary_large_image" },
  openGraph: { images: [profileImage], description, title: "Contact · Aaryan Singh", url: "/contact" },
  alternates: { canonical: "/contact" },
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string }> }) {
  const { sent, error } = await searchParams

  return (
    <article>
      <header className="page-head">
        <Inscription>Contact.</Inscription>
        <Axis tiles={3} seed="contact" />
      </header>
      <div className="shaft">
        <section aria-label="A letter">
          <MetaBlock
            rows={[
              ["Email", <a key="email" href={`mailto:${profile.email}`}>{profile.email}</a>],
              ["GitHub", <a key="github" href="https://github.com/maskjelly">maskjelly</a>],
              ["X", <a key="x" href="https://x.com/aaryantwt">@aaryantwt</a>],
              ["Time zone", <>UTC+5:30<LocalClock before=" · " after=" now" /></>],
            ]}
          />
          <div className="letter-head">
            {sent && <p className="notice" role="status">Thanks for writing. Your note is in my inbox.</p>}
            {error && <p className="notice" role="alert">{error}</p>}
            <p>
              You can email <a href={`mailto:${profile.email}`}>{profile.email}</a> or leave a note here.
            </p>
          </div>

          <form className="letter" method="post" action="/api/inbox">
            <p className="salutation" aria-hidden="true">Dear Aaryan,</p>
            <label>
              <span>Message</span>
              <textarea name="body" required rows={7} maxLength={10000} />
            </label>
            <p className="sincerely" aria-hidden="true">Yours sincerely,</p>
            <div className="pair">
              <label>
                <span>Name (optional)</span>
                <input name="name" autoComplete="name" maxLength={120} />
              </label>
              <label>
                <span>Email (if you’d like a reply)</span>
                <input name="email" type="email" autoComplete="email" maxLength={254} />
              </label>
            </div>
            <label className="sr-only" aria-hidden="true">
              Website <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
            <input type="hidden" name="source" value="contact form" />
            <button type="submit">Send message</button>
          </form>

          <p className="postscript">
            P.S. Agents can POST to <a href="/api/inbox">/api/inbox</a> or use the MCP server at <code>https://whiteye.in/mcp</code>.
            See <a href="/llms.txt">llms.txt</a>.
          </p>
        </section>
        <Colophon />
      </div>
    </article>
  )
}
