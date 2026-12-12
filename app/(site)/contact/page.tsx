import { profileImage } from "@/lib/profile"
import type { Metadata } from "next"

const description = "Leave Aaryan Singh a message. People and agents welcome."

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
    <>
      <div className="address-block">
        <h1 className="page-title">Write to me</h1>
        <p>
          You can email <a href="mailto:aaryan@whiteye.in">aaryan@whiteye.in</a> or leave a note here.
        </p>
      </div>
      {sent && <p role="status">Thanks for writing. Your note is in my inbox.</p>}
      {error && <p role="alert">{error}</p>}

      <form className="contact-form" method="post" action="/api/inbox">
        <label>
          Name <span>(optional)</span> <input name="name" autoComplete="name" maxLength={120} />
        </label>
        <label>
          Email <span>(if you’d like a reply)</span> <input name="email" type="email" autoComplete="email" maxLength={254} />
        </label>
        <label>
          Message <textarea name="body" required rows={6} maxLength={10000} />
        </label>
        <label className="sr-only" aria-hidden="true">
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        <input type="hidden" name="source" value="contact form" />
        <button type="submit">Send message</button>
      </form>

      <details className="agent-contact">
        <summary>Contact via API or MCP</summary>
        <p>Agents can POST to <a href="/api/inbox">/api/inbox</a> or use the MCP server at <code>https://whiteye.in/mcp</code>.
        See <a href="/llms.txt">llms.txt</a>.</p>
      </details>
    </>
  )
}
