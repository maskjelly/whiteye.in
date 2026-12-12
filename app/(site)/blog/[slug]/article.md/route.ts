import { articleMarkdown } from "@/lib/article-markdown"
import { getPostMeta, posts } from "@/lib/posts"
import { SITE } from "@/lib/structured-data"

export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const post = getPostMeta((await params).slug)
  if (!post) return new Response(null, { status: 404 })
  return new Response(articleMarkdown(post), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Link: `<${SITE}/blog/${post.slug}>; rel="canonical"`,
    },
  })
}
