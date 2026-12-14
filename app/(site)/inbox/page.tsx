import type { Metadata } from "next"
import { cookies } from "next/headers"
import { isOwnerSession, listMessages, SESSION_COOKIE } from "@/lib/inbox"
import { Inscription } from "@/components/monolith"
import { remove, signIn, signOut } from "./actions"
import "./inbox.css"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Inbox",
  robots: { index: false, follow: false },
}

export default async function InboxPage() {
  if (!isOwnerSession((await cookies()).get(SESSION_COOKIE)?.value)) {
    return (
      <>
        <header className="page-head">
          <Inscription>Inbox.</Inscription>
        </header>
        <form className="inbox-door" action={signIn}>
          <label>
            <span className="data">Token</span> <input name="token" type="password" autoComplete="current-password" required />
          </label>
          <button type="submit">Open</button>
        </form>
      </>
    )
  }

  const messages = await listMessages()

  return (
    <>
      <header className="page-head">
        <Inscription>Inbox.</Inscription>
      </header>
      <div className="data inbox-count">
        {messages.length} {messages.length === 1 ? "message" : "messages"} ·{" "}
        <form action={signOut} className="inline-form">
          <button type="submit">Sign out</button>
        </form>
      </div>
      <ol className="inbox">
        {messages.map((m) => (
          <li key={m.id}>
            <p className="data">
              #{m.id} · {m.kind} · <time dateTime={m.createdAt}>{m.createdAt.slice(0, 16).replace("T", " ")} UTC</time>
              {m.source && <> · <span className="inbox-source">{m.source}</span></>}
            </p>
            <p>
              <strong>{m.fromName ?? "Anonymous"}</strong>
              {m.fromEmail && (
                <>
                  {" "}
                  &lt;<a href={`mailto:${m.fromEmail}${m.subject ? `?subject=${encodeURIComponent(`Re: ${m.subject}`)}` : ""}`}>{m.fromEmail}</a>&gt;
                </>
              )}
              {m.subject && <> · {m.subject}</>}
            </p>
            <p className="inbox-body">{m.body}</p>
            {m.userAgent && <p className="inbox-ua">{m.userAgent}</p>}
            <form action={remove} className="inline-form">
              <input type="hidden" name="id" value={m.id} />
              <button type="submit">Delete</button>
            </form>
          </li>
        ))}
      </ol>
    </>
  )
}
