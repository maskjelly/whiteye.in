// The few Redis commands the minute needs, behind one function with the same shape as
// `pipeline` in the site's lib/analytics.ts. In the Next.js app, use `upstash()` (or pass
// that existing `pipeline`); locally, `memory()` stands in for Redis.

export type Command = (string | number)[]
export type Pipeline = (commands: Command[]) => Promise<unknown[]>

/** Upstash REST. Gives up after `timeoutMs` so a slow store can never hold an image past GitHub's 4 s limit. */
export function upstash(url: string, token: string, timeoutMs = 1500): Pipeline {
  return async (commands) => {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (!res.ok) throw new Error(`minute store: ${res.status}`)
    const rows = (await res.json()) as { result?: unknown; error?: string }[]
    const failed = rows.find((r) => r.error)
    if (failed) throw new Error(`minute store: ${failed.error}`)
    return rows.map((r) => r.result)
  }
}

/** In-memory stand-in: GET, SET (NX, PX), GETDEL, DEL, INCR, EXPIRE, LPUSH, LTRIM, LRANGE. */
export function memory(clock: () => number = Date.now): Pipeline {
  const data = new Map<string, { value: string | string[]; until: number }>()
  const live = (key: string) => {
    const hit = data.get(key)
    if (hit && hit.until <= clock()) data.delete(key)
    return data.get(key)
  }
  const run = ([name, ...args]: Command): unknown => {
    const key = String(args[0])
    const entry = live(key)
    switch (String(name).toUpperCase()) {
      case "GET":
        return typeof entry?.value === "string" ? entry.value : null
      case "GETDEL": {
        data.delete(key)
        return typeof entry?.value === "string" ? entry.value : null
      }
      case "DEL":
        return data.delete(key) ? 1 : 0
      case "SET": {
        const flags = args.slice(2).map((a) => String(a).toUpperCase())
        if (flags.includes("NX") && entry) return null
        const px = flags.indexOf("PX")
        data.set(key, { value: String(args[1]), until: px < 0 ? Infinity : clock() + Number(args[px + 3]) })
        return "OK"
      }
      case "INCR": {
        const next = Number(entry?.value ?? 0) + 1
        data.set(key, { value: String(next), until: entry?.until ?? Infinity })
        return next
      }
      case "EXPIRE": {
        if (entry) entry.until = clock() + Number(args[1]) * 1000
        return entry ? 1 : 0
      }
      case "LPUSH": {
        const list = Array.isArray(entry?.value) ? entry.value : []
        list.unshift(...args.slice(1).map(String))
        data.set(key, { value: list, until: Infinity })
        return list.length
      }
      case "LTRIM": {
        if (Array.isArray(entry?.value)) entry.value = entry.value.slice(Number(args[1]), Number(args[2]) + 1)
        return "OK"
      }
      case "LRANGE":
        return Array.isArray(entry?.value) ? entry.value.slice(Number(args[1]), Number(args[2]) + 1) : []
      default:
        throw new Error(`memory store: ${name} is not implemented`)
    }
  }
  return async (commands) => commands.map(run)
}
