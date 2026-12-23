import { read, type State } from "@/lib/minute"
import { store } from "@/lib/minute-env"
import { render, type Layout, type Theme } from "@/lib/minute-svg"

export const dynamic = "force-dynamic"

const HEADERS = {
  "Content-Type": "image/svg+xml; charset=utf-8",
  // GitHub's image proxy passes this on. A bare "no-cache" is not enough: its CDN then keeps
  // the picture for at least 35 s (measured). With max-age=0 it asks again on every view.
  "Cache-Control": "no-cache, no-store, max-age=0, must-revalidate",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
  "X-Content-Type-Options": "nosniff",
}

// Every reader's image comes from GitHub's proxy, so readers cannot be limited one by one.
// Instead the store is read at most four times a second, whatever the traffic.
const REUSE_MS = 250
let last: { at: number; state: Promise<State> } | null = null

function recent(): Promise<State> {
  const now = Date.now()
  if (!last || now - last.at > REUSE_MS) last = { at: now, state: read(store, now) }
  return last.state.then((state) => ({ ...state, now: Date.now() }))
}

export async function GET(req: Request) {
  const query = new URL(req.url).searchParams
  const theme: Theme = query.get("theme") === "light" ? "light" : "dark"
  const layout: Layout = query.get("w") === "narrow" ? "narrow" : "wide"
  return new Response(render(await recent(), theme, layout), { headers: HEADERS })
}
