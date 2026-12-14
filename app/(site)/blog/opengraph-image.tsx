import { socialImage } from "@/components/social-image"
import { posts } from "@/lib/posts"

export const alt = "Writing by Aaryan Singh: essays on systems and performance"
export const dynamic = "force-static"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OG() {
  return socialImage({
    title: "Writing",
    label: "whiteye.in / writing",
    subtitle: `${posts.length} systems essays by Aaryan Singh`,
  })
}
