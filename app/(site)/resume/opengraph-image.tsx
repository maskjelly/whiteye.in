import { profileTitle } from "@/lib/profile"
import { socialImage } from "@/components/social-image"

export const alt = profileTitle
export const dynamic = "force-static"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Image() {
  return socialImage({ label: "whiteye.in / résumé" })
}
