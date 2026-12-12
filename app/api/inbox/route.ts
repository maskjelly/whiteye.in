import { NextRequest } from "next/server"
import {
  allowedFrom,
  clientIp,
  InboxUnavailableError,
  isOwnerToken,
  KINDS,
  LIMITS,
  listMessages,
  parseMessage,
  saveMessage,
} from "@/lib/inbox"

const MAX_BYTES = 64 * 1024

const usage = {
  description:
    "Leave Aaryan Singh a message, note, link or email to read later. Send a POST with JSON, a form or plain text.",
  endpoint: "https://whiteye.in/api/inbox",
  method: "POST",
  fields: {
    body: `required, the message (up to ${LIMITS.body} characters; \`message\` also works)`,
    kind: `optional, one of ${KINDS.join(", ")} (default message)`,
    name: "optional, who you are, or which agent and on whose behalf",
    email: "optional, an address for a reply",
    subject: "optional",
    source: "optional, a URL or context for the message",
  },
  example: {
    kind: "email",
    name: "Research agent for Jane Doe",
    email: "jane@example.com",
    subject: "Founding engineer role",
    body: "Hi Aaryan, ...",
  },
  limits: "10 messages per hour per IP.",
  alternatives: {
    mcp: "https://whiteye.in/mcp (Streamable HTTP; tools: get_profile, get_answer, send_message)",
    email: "aaryan@whiteye.in",
    form: "https://whiteye.in/contact",
  },
}

function isForm(contentType: string) {
  return contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")
}

function reply(form: boolean, status: number, payload: { ok: boolean; id?: number; error?: string }) {
  if (form) {
    const target = payload.ok ? "/contact?sent=1" : `/contact?error=${encodeURIComponent(payload.error ?? "Something went wrong.")}`
    return new Response(null, { status: 303, headers: { Location: target } })
  }
  return Response.json(payload, { status })
}

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization")
  if (auth?.startsWith("Bearer ") && isOwnerToken(auth.slice(7))) {
    try {
      return Response.json({ messages: await listMessages() }, { headers: { "Cache-Control": "no-store" } })
    } catch (err) {
      if (err instanceof InboxUnavailableError) return Response.json({ error: "Inbox not configured." }, { status: 503 })
      throw err
    }
  }
  return Response.json(usage)
}

export async function POST(req: NextRequest) {
  const contentType = req.headers.get("content-type") ?? ""
  const form = isForm(contentType)

  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) {
    return reply(form, 413, { ok: false, error: "Message is too large." })
  }

  const ip = clientIp(req.headers)
  if (!allowedFrom(ip)) {
    return reply(form, 429, { ok: false, error: "Too many messages from here. Try again in an hour." })
  }

  let input: Record<string, unknown>
  try {
    if (contentType.includes("application/json")) {
      const json = await req.json()
      if (!json || typeof json !== "object" || Array.isArray(json)) throw new Error("not an object")
      input = json
    } else if (form) {
      input = Object.fromEntries([...(await req.formData()).entries()].filter(([, v]) => typeof v === "string"))
    } else {
      input = { body: await req.text() }
    }
  } catch {
    return reply(form, 400, { ok: false, error: "Could not read the request body." })
  }

  // Honeypot field on the contact form: bots fill it, people never see it.
  if (typeof input.website === "string" && input.website) return reply(form, 201, { ok: true })

  const parsed = parseMessage(input)
  if (!parsed.ok) return reply(form, 400, { ok: false, error: parsed.error })

  try {
    const id = await saveMessage(parsed.value, { ip, userAgent: req.headers.get("user-agent") })
    if (id === null) return reply(form, 429, { ok: false, error: "The inbox is busy. Try again in an hour." })
    return reply(form, 201, { ok: true, id })
  } catch (err) {
    if (err instanceof InboxUnavailableError) return reply(form, 503, { ok: false, error: "Inbox not configured." })
    throw err
  }
}
