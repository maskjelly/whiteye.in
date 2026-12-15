import type { Metadata } from "next"
import { cookies } from "next/headers"
import { isOwnerSession, listMessages, SESSION_COOKIE } from "@/lib/inbox"
import { remove, signIn, signOut } from "./actions"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Inbox",
  robots: { index: false, follow: false },
}

export default async function InboxPage() {
  if (!isOwnerSession((await cookies()).get(SESSION_COOKIE)?.value)) {
    return (
      <>
        <h1 className="page-title">Inbox</h1>
        <form className="contact-form" action={signIn}>
          <label>
            Token <input name="token" type="password" autoComplete="current-password" required />
          </label>
          <button type="submit">Open</button>
        </form>
      </>
    )
  }

  const messages = await listMessages()

  return (
    <>
      <h1 className="page-title">Inbox</h1>
      <div className="muted">
        {messages.length} {messages.length === 1 ? "message" : "messages"} ·{" "}
        <form action={signOut} className="inline-form">
          <button type="submit">Sign out</button>
        </form>
      </div>
      <ol className="inbox">
        {messages.map((m) => (
          <li key={m.id}>
            <p className="muted">
              #{m.id} · {m.kind} · <time dateTime={m.createdAt}>{m.createdAt.slice(0, 16).replace("T", " ")} UTC</time>
              {m.source && <> · {m.source}</>}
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
            {m.userAgent && <p className="muted inbox-ua">{m.userAgent}</p>}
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
