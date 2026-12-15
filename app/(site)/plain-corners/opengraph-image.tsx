import { socialImage } from "@/components/social-image"

export const alt = "Plain Corners — a tiny Mac app for subtler window corners"
export const dynamic = "force-static"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OG() {
  return socialImage({
    title: "Plain Corners", label: "whiteye.in / macOS", subtitle: "Subtler corners for Mac windows",
  })
}
