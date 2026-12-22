import { notFound } from "next/navigation"
import { socialImage } from "@/components/social-image"
import { projects } from "@/lib/objects"
import { walkthroughFor } from "@/lib/walkthroughs"

export const dynamic = "force-static"
export const dynamicParams = false
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }))

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = projects.find(item => item.slug === slug)
  if (!project) notFound()
  const title = walkthroughFor(slug)?.headline ?? project.headline
  return socialImage({ title, label: "whiteye.in / projects", subtitle: project.title + " by Aaryan Singh", image: project.image })
}
