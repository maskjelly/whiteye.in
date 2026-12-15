import { Children, isValidElement, type ReactNode } from "react"
import { Code } from "@/components/code"
import { Caption, Diagram } from "@/components/figure"
import { getPostComponent } from "./post-components"
import type { PostMeta } from "./posts"
import { SITE } from "./structured-data"
import profile from "./resume-data.json"

// The essays are static JSX documents shared with the HTML and XP readers.
// Keep code verbatim and use captions instead of drawing the figures.
function markdown(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(markdown).join("")
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (!isValidElement<{ children?: ReactNode; href?: string; lang?: string; title?: string }>(node)) return ""

  const { type, props: { children, href, lang, title } } = node
  if (type === Diagram) return title ? `**${title}**\n\n` : ""
  if (type === Code || type === "pre") {
    const code = isValidElement<{ children: string }>(children) ? children.props.children : String(children)
    return "```" + (lang ?? "") + "\n" + code.trimEnd() + "\n```\n\n"
  }
  if (type === "ol" || type === "ul") {
    return Children.toArray(children).map((item, i) =>
      `${type === "ol" ? `${i + 1}.` : "-"} ${markdown(item).trim()}`
    ).join("\n") + "\n\n"
  }
  const body = markdown(children)
  switch (type) {
    case "h2": return `## ${body}\n\n`
    case "h3": return `### ${body}\n\n`
    case "code": return "`" + body + "`"
    case "strong": return `**${body}**`
    case "em": return `*${body}*`
    case "a": return href ? `[${body}](<${new URL(href, SITE).href}>)` : body
    case Caption:
    case "p":
    case "div": return body.trim() + "\n\n"
    default: return body
  }
}

export function articleMarkdown(post: PostMeta) {
  const document = getPostComponent(post.slug)
  if (!document) throw new Error(`Missing essay body for ${post.slug}`)
  return [
    `# ${post.title}`,
    `By [${profile.name}](${SITE}/about) · Published ${post.date}${post.updated ? ` · Updated ${post.updated}` : ""}`,
    `[Original essay and diagrams](${SITE}/blog/${post.slug})`,
    markdown(document()).trim(),
  ].join("\n\n") + "\n"
}
