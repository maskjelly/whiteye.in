import { allowed, isPerson, press } from "@/lib/minute"
import { RETURN_TO, SECRET, store } from "@/lib/minute-env"

export const dynamic = "force-dynamic"

// The link in the README. Whatever happens, the reader is sent straight back to the profile;
// the picture there shows the result.
const back = () => new Response(null, { status: 303, headers: { Location: RETURN_TO, "Cache-Control": "no-store" } })

export async function GET(req: Request) {
  const res = back()
  if (req.method !== "GET" || !isPerson(req.headers)) return res
  try {
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local"
    if (!(await allowed(store, ip, SECRET))) return res
    const token = /(?:^|;\s*)minute=([\w-]+)/.exec(req.headers.get("cookie") ?? "")?.[1] ?? null
    const result = await press(store, token)
    if (result.token) {
      const secure = new URL(req.url).protocol === "https:" ? "; Secure" : ""
      res.headers.append("Set-Cookie", `minute=${result.token}; Max-Age=60; Path=/api/minute; HttpOnly; SameSite=Lax${secure}`)
    }
  } catch {
    // A store failure must not strand anyone on an error page.
  }
  return res
}

// Next.js would otherwise answer HEAD by running GET, and a link checker would press the ring.
export const HEAD = back
