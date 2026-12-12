import { NextRequest } from "next/server"
import { allowedFrom, clientIp, InboxUnavailableError, KINDS, LIMITS, parseMessage, saveMessage } from "@/lib/inbox"
import { SITE } from "@/lib/structured-data"
import { publicProfile } from "@/lib/public-profile"
import { posts } from "@/lib/posts"
import { articleMarkdown } from "@/lib/article-markdown"
import { resumeText } from "@/lib/resume-text"

// A stateless MCP server over Streamable HTTP (JSON responses, no SSE stream).
// Lets agents read Aaryan's profile and leave Aaryan a message.

const PROTOCOL_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"]

// Resolve only these public documents. The client-supplied URI is never fetched.
const resources = [
  {
    uri: `${SITE}/profile.json`, name: "Aaryan Singh", mimeType: "application/json",
    description: "Profile, current work, project evidence, questions, answers and sources.",
    read: () => JSON.stringify(publicProfile()),
  },
  {
    uri: `${SITE}/resume.txt`, name: "Aaryan Singh’s résumé", mimeType: "text/plain",
    description: "Experience, skills, education and project benchmarks.",
    read: resumeText,
  },
  ...posts.map(post => ({
    uri: `${SITE}/blog/${post.slug}/article.md`, name: post.title, mimeType: "text/markdown",
    description: post.description, read: () => articleMarkdown(post),
  })),
]

const tools = [
  {
    name: "get_profile",
    title: "Get Aaryan Singh's résumé",
    description: "Returns Aaryan Singh's résumé as plain text: experience, projects, open-source work, skills and contact details.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
  },
  {
    name: "send_message",
    title: "Send Aaryan a message",
    description:
      "Leaves Aaryan Singh a message, note, link or email in Aaryan's inbox, to read later. Say who you are and, if you act for someone, on whose behalf. Include an email address if you want a reply.",
    inputSchema: {
      type: "object",
      properties: {
        body: { type: "string", maxLength: LIMITS.body, description: "The message." },
        kind: { type: "string", enum: [...KINDS], default: "message" },
        name: { type: "string", maxLength: LIMITS.name, description: "Who is writing." },
        email: { type: "string", maxLength: LIMITS.email, description: "Where to send a reply." },
        subject: { type: "string", maxLength: LIMITS.subject },
        source: { type: "string", maxLength: LIMITS.source, description: "A URL or context for the message." },
      },
      required: ["body"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
]

type RpcRequest = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> }

class RpcError extends Error {
  constructor(public code: number, message: string) {
    super(message)
  }
}

function toolText(text: string, isError = false) {
  return { content: [{ type: "text", text }], isError }
}

async function callTool(name: unknown, args: Record<string, unknown>, req: NextRequest) {
  if (name === "get_profile") return toolText(resumeText())
  if (name !== "send_message") throw new RpcError(-32602, `Unknown tool: ${String(name)}`)

  const ip = clientIp(req.headers)
  if (!allowedFrom(ip)) return toolText("Too many messages from here. Try again in an hour.", true)
  const parsed = parseMessage(args)
  if (!parsed.ok) return toolText(parsed.error, true)
  try {
    const id = await saveMessage(
      { ...parsed.value, source: parsed.value.source ?? "mcp" },
      { ip, userAgent: req.headers.get("user-agent") }
    )
    if (id === null) return toolText("The inbox is busy. Try again in an hour.", true)
    return toolText(`Delivered to Aaryan's inbox as message #${id}. Aaryan reads messages later and replies by email when an address is given.`)
  } catch (err) {
    if (err instanceof InboxUnavailableError) return toolText("The inbox is not configured right now. Email aaryan@whiteye.in instead.", true)
    throw err
  }
}

async function handle(msg: RpcRequest, req: NextRequest): Promise<unknown> {
  const params = msg.params ?? {}
  switch (msg.method) {
    case "initialize": {
      const requested = String(params.protocolVersion ?? "")
      return {
        protocolVersion: PROTOCOL_VERSIONS.includes(requested) ? requested : PROTOCOL_VERSIONS[0],
        capabilities: { tools: { listChanged: false }, resources: { listChanged: false, subscribe: false } },
        serverInfo: { name: "whiteye.in", title: "Aaryan Singh", version: "1.1.0" },
        instructions:
          "Aaryan Singh's personal site. List resources to read the sourced profile or full essays. Call get_profile to read the résumé. Call send_message to leave Aaryan a message or email to read later.",
      }
    }
    case "ping":
      return {}
    case "resources/list":
      return { resources: resources.map(({ uri, name, mimeType, description }) => ({ uri, name, mimeType, description })) }
    case "resources/templates/list":
      return { resourceTemplates: [] }
    case "resources/read": {
      if (typeof params.uri !== "string") throw new RpcError(-32602, "A resource URI is required")
      const resource = resources.find(item => item.uri === params.uri)
      if (!resource) throw new RpcError(-32002, "Resource not found")
      return { contents: [{ uri: resource.uri, mimeType: resource.mimeType, text: resource.read() }] }
    }
    case "tools/list":
      return { tools }
    case "tools/call":
      return callTool(params.name, (params.arguments as Record<string, unknown>) ?? {}, req)
    default:
      throw new RpcError(-32601, `Method not found: ${msg.method}`)
  }
}

export async function POST(req: NextRequest) {
  let msg: RpcRequest
  try {
    msg = await req.json()
  } catch {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400 })
  }
  if (!msg || typeof msg !== "object" || Array.isArray(msg) || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } }, { status: 400 })
  }

  // Notifications (no id) need no response body.
  if (msg.id === undefined || msg.id === null) return new Response(null, { status: 202 })

  try {
    return Response.json({ jsonrpc: "2.0", id: msg.id, result: await handle(msg, req) })
  } catch (err) {
    const error = err instanceof RpcError ? { code: err.code, message: err.message } : { code: -32603, message: "Internal error" }
    return Response.json({ jsonrpc: "2.0", id: msg.id, error })
  }
}

// No server-initiated stream and no sessions.
export function GET() {
  return new Response("This MCP server takes JSON-RPC over POST. See https://whiteye.in/llms.txt", {
    status: 405,
    headers: { Allow: "POST" },
  })
}
