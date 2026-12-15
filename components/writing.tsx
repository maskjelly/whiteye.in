import Link from "next/link"
import { posts } from "@/lib/posts"

export function Writing({ limit }: { limit?: number }) {
  return (
    <div className="essays">
      {posts.slice(0, limit).map((post) => (
        <Link key={post.slug} href={`/blog/${post.slug}`}>
          <span>{post.title}</span>
          <small><time dateTime={new Date(`${post.date} UTC`).toISOString()}>{post.date}</time> · {post.readingTime}</small>
        </Link>
      ))}
    </div>
  )
}
