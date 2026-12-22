import { memory, upstash, type Pipeline } from "./minute-store"

// Where the minute keeps its state, and where a press sends people back to.
// The site already has these two variables set for its analytics store.

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN

export const store: Pipeline = url && token ? upstash(url, token) : memory()
export const SECRET = process.env.MINUTE_SECRET ?? token ?? "local"
/** Fixed on the server, never taken from the request, so the press cannot be used to redirect anywhere else. */
// GitHub renames the README's <a name="minute"> to "user-content-minute"; using that name lets the
// browser itself scroll back to the README, with no help from GitHub's scripts.
export const RETURN_TO = process.env.MINUTE_RETURN_TO ?? "https://github.com/maskjelly#user-content-minute"
