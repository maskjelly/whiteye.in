import { previews } from "@/lib/objects"

export const dynamic = "force-static"

/** Loaded by the link previews on first hover. */
export const GET = () => Response.json(previews())
