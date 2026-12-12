import { socialImage } from "@/components/social-image"
import { getPostMeta, posts } from "@/lib/posts"

export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getPostMeta(slug)
  if (!post) return new Response(null, { status: 404 })
  return socialImage({
    title: post.title,
    subtitle: post.description,
    path: `whiteye.in/blog/${post.slug}`,
    meta: post.date.toUpperCase(),
  })
}
