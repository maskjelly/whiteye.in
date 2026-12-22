import { notFound } from "next/navigation"
import { socialImage } from "@/components/social-image"
import { openSource } from "@/lib/objects"

export const dynamic = "force-static"
export const dynamicParams = false
export const generateStaticParams = () => openSource.map(({ slug }) => ({ slug }))

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const repo = openSource.find(item => item.slug === slug)
  if (!repo) notFound()
  return socialImage({ title: repo.displayName, label: "whiteye.in / open source", subtitle: "Contributions by Aaryan Singh", image: repo.image })
}
