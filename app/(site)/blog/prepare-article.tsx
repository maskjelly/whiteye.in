import { cloneElement, isValidElement, type ReactNode } from "react"
import { Code } from "@/components/code"
import { headingId } from "./heading-id"

type Props = { children?: ReactNode; id?: string; className?: string; href?: string }

function textOf(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (isValidElement<Props>(node)) return textOf(node.props.children)
  return typeof node === "string" || typeof node === "number" ? String(node) : ""
}

// Decorate the static JSX for the reader without changing the Markdown source.
export function prepareArticle(document: ReactNode, url: string) {
  const headings: { id: string; text: string }[] = []
  const ids = new Set<string>()
  const citations = new Set<string>()
  let lead: string | undefined

  function visit(node: ReactNode, references = false): ReactNode {
    if (Array.isArray(node)) {
      const children = node.map(child => visit(child, references))
      return children.some((child, i) => child !== node[i]) ? children : node
    }
    if (!isValidElement<Props>(node)) return node

    const { children, className, href } = node.props
    if (node.type === "p" && className === "lead") lead = textOf(children).trim()
    if (references && node.type === "a" && href) citations.add(new URL(href, url).href)
    // Older essays have bare listings. Give them the same copy control.
    if (node.type === "pre" && isValidElement<Props>(children) && children.type === "code" && typeof children.props.children === "string") {
      return <Code>{children.props.children}</Code>
    }
    if (node.type === "h2") {
      const text = textOf(children).trim()
      const id = headingId(text, ids, node.props.id)
      headings.push({ id, text })
      return cloneElement(node, { id }, children,
        <a className="anchor" href={`#${id}`} aria-label={`Link to the section “${text}”`} />)
    }

    const nested = visit(children, references || className === "references")
    if (nested === children) return node
    return cloneElement(node, undefined, ...(Array.isArray(nested) ? nested : [nested]))
  }

  const body = visit(document)
  return {
    body,
    headings,
    metadata: {
      abstract: lead,
      citation: [...citations],
      hasPart: headings.map(({ id, text }) => ({
        "@type": "WebPageElement",
        "@id": `${url}#${id}`,
        name: text,
        url: `${url}#${id}`,
      })),
    },
  }
}
