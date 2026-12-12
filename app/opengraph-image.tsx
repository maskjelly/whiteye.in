import { profileTitle } from "@/lib/profile"
import { readFile } from "node:fs/promises"
import { join } from "node:path"

export const alt = profileTitle
export const dynamic = "force-static"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OG() {
  const poster = await readFile(join(process.cwd(), "public", "og.png"))
  return new Response(poster, { headers: { "Content-Type": contentType } })
}
