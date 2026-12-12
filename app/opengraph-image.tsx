import { currentJob, profileTitle } from "@/lib/profile"
import { socialImage } from "@/components/social-image"

export const alt = profileTitle
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OG() {
  return socialImage({
    title: "Aaryan Singh",
    subtitle: `${currentJob.role} at ${currentJob.company}.`,
    path: "whiteye.in",
    meta: "SOFTWARE ENGINEER",
  })
}
