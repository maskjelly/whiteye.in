import { createCssVariablesTheme, createHighlighterCore, type HighlighterCore } from "shiki/core"
import { createOnigurumaEngine } from "shiki/engine/oniguruma"
import CopyButton from "@/components/copy-button"

// Token roles come out as CSS variables (set on .code-block in globals.css), so listings are
// printed in the page's own ink and follow the light and dark themes without a second render.
const THEME = "site"
const theme = createCssVariablesTheme({ name: THEME, variablePrefix: "--shiki-", fontStyle: true })

let highlighterPromise: Promise<HighlighterCore> | null = null

function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes: [theme],
      langs: [
        import("shiki/langs/typescript.mjs"),
        import("shiki/langs/tsx.mjs"),
        import("shiki/langs/javascript.mjs"),
        import("shiki/langs/bash.mjs"),
        import("shiki/langs/c.mjs"),
        import("shiki/langs/cpp.mjs"),
        import("shiki/langs/rust.mjs"),
        import("shiki/langs/python.mjs"),
        import("shiki/langs/sql.mjs"),
        import("shiki/langs/json.mjs"),
        import("shiki/langs/ini.mjs"),
      ],
      engine: createOnigurumaEngine(import("shiki/wasm")),
    })
  }
  return highlighterPromise
}

/** What the margin label says: the language's name, not the highlighter's id. */
const LANGUAGE_NAMES: Record<string, string> = {
  c: "C", cpp: "C++", rust: "Rust", rs: "Rust", go: "Go", python: "Python", py: "Python",
  ts: "TypeScript", tsx: "TypeScript", typescript: "TypeScript", js: "JavaScript", javascript: "JavaScript",
  bash: "Shell", sh: "Shell", shell: "Shell", sql: "SQL", json: "JSON", toml: "TOML", yaml: "YAML", ini: "INI",
  asm: "Assembly", text: "", txt: "", plaintext: "",
}

export async function Code({
  lang = "text",
  children,
}: {
  lang?: string
  children: string
}) {
  const raw = String(children).replace(/\n$/, "")
  const label = LANGUAGE_NAMES[lang] ?? lang
  const compact = !label && !raw.includes("\n")
  const highlighter = label ? await getHighlighter() : null
  const html = highlighter?.getLoadedLanguages().includes(lang)
    ? highlighter.codeToHtml(raw, { lang, theme: THEME })
    : null

  return (
    <div className="code-block" data-lang={lang} data-compact={compact || undefined}>
      <div className="code-tools">
        {label && <span className="code-lang">{label}</span>}
        <CopyButton code={raw} />
      </div>
      {html
        ? <div dangerouslySetInnerHTML={{ __html: html }} />
        : <pre tabIndex={0}><code>{raw}</code></pre>}
    </div>
  )
}
