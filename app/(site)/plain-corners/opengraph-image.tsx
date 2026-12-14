import { socialImage } from "@/components/social-image"

export const alt = "Plain Corners: a small Mac app that sets the corner radius of windows"
export const dynamic = "force-static"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OG() {
  return socialImage({
    title: "Plain Corners", label: "whiteye.in / macOS", subtitle: "Window geometry on macOS",
  })
}
