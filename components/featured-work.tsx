import { projectItems } from "@/lib/project-items"
import { walkthroughPath } from "@/lib/walkthroughs"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

const featured = [
  {
    name: "instantKV",
    description: "Offline memory for AI agents. 95.13% Recall@10 on LongMemEval-S.",
    mark: <path d="m18 3 15 7-15 7-15-7Zm-15 12 15 7 15-7v5l-15 7-15-7Zm0 10 15 7 15-7v3l-15 7-15-7Z" />,
  },
  {
    name: "rushort",
    description: "A URL shortener that hit 1.34M redirects/s on a four-vCPU VPS over loopback.",
    mark: <path d="M12 6h8L9 30H1zm11 0h12L24 30H12Z" />,
  },
  {
    name: "Morse",
    description: "An agent runtime that keeps working when you close your laptop.",
    mark: <g><rect x="2" y="14" width="7" height="8" rx="3.5" /><rect x="13" y="6" width="8" height="24" rx="4" /><rect x="25" y="10" width="8" height="16" rx="4" /></g>,
  },
]

export function FeaturedWork() {
  const more = projectItems.filter(item => !featured.some(p => p.name === item.title))
  return (
    <>
      <ul className="featured-work">
        {featured.map(({ name, description, mark }) => (
          <li key={name}>
            <Link href={walkthroughPath(name) ?? `/projects#${name}`}>
              <span className="project-symbol"><svg aria-hidden="true" viewBox="0 0 36 36" fill="currentColor">{mark}</svg></span>
              <h3>{name}</h3>
              <p>{description}</p>
              <small>Rust</small>
              <ArrowUpRight size={19} strokeWidth={1.7} />
            </Link>
          </li>
        ))}
      </ul>
      <ul className="other-work">
        {more.map(({ title, href, description }) => (
          <li key={title}><Link href={href}>{title}</Link> {description}</li>
        ))}
      </ul>
    </>
  )
}
