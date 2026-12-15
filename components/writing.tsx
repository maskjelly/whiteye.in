import Link from "next/link"
import { posts } from "@/lib/posts"

export function Writing({ limit }: { limit?: number }) {
  return (
    <div className="essays">
      {posts.slice(0, limit).map((post, index) => {
        const iso = new Date(`${post.date} UTC`).toISOString().slice(0, 10)
        return (
          <Link key={post.slug} href={`/blog/${post.slug}`} data-lead={index === 0 || undefined}>
            <time dateTime={iso}>{iso}</time>
            <span>{post.title}</span>
            {index === 0 && <p>{post.description}</p>}
            <small>{post.readingTime}</small>
          </Link>
        )
      })}
    </div>
  )
}
