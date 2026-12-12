import { notFound } from "next/navigation"
import { socialImage } from "@/components/social-image"
import { walkthroughs, walkthroughFor } from "@/lib/walkthroughs"

export const dynamic = "force-static"
export const dynamicParams = false
export const generateStaticParams = () => walkthroughs.map(({ slug }) => ({ slug }))

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const entry = walkthroughFor((await params).slug)
  if (!entry) notFound()
  return socialImage({ title: entry.headline, label: "whiteye.in / projects", subtitle: entry.name + " by Aaryan Singh" })
}
