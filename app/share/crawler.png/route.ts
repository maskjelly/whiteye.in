import { socialImage } from "@/components/social-image"

export const dynamic = "force-static"

export function GET() {
  return socialImage({
    label: "whiteye.in / study guide",
    title: "Web crawling in Rust",
    subtitle: "12 weeks of projects and reading",
  })
}
