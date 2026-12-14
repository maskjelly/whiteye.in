import Link from "next/link"
import { corpus } from "@/lib/abstracts"
import { shortDate } from "@/lib/dates"

/** The essays as a numbered corpus: numeral, title, abstract, then date and reading time. */
export function Writing({ limit }: { limit?: number }) {
  const essays = corpus.slice(0, limit)
  return (
    <ol className="ledger numbered" reversed start={essays[0]?.number}>
      {essays.map(post => (
        <li key={post.slug} value={post.number}>
          <span className="num" aria-hidden="true">{post.number}</span>
          <Link href={`/blog/${post.slug}`} className="entry">
            <span className="name">{post.title}</span>
            <span className="abstract">{post.abstract}</span>
            <small><time dateTime={post.published}>{shortDate(post.date)}</time> · {post.readingTime}</small>
          </Link>
        </li>
      ))}
    </ol>
  )
}
