import Link from "next/link"
import { posts } from "@/lib/posts"

const date = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" })

export function Writing({ limit }: { limit?: number }) {
  return (
    <div className="essays">
      {posts.slice(0, limit).map(post => {
        const iso = new Date(`${post.date} UTC`).toISOString().slice(0, 10)
        return (
          <Link key={post.slug} href={`/blog/${post.slug}`}>
            <span>{post.title}</span>
            <small><time dateTime={iso}>{date.format(new Date(iso))}</time>, {post.readingTime}</small>
          </Link>
        )
      })}
    </div>
  )
}
