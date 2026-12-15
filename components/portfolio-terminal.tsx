"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { X } from "lucide-react"
import Link from "next/link"
import { faq } from "@/lib/profile"
import profile from "@/lib/resume-data.json"

const topics = faq.map(item => item.id)
const commands = ["whoami", "projects", "ask", "contact", "github", "keys", "clear"]

function answer(query: string) {
  const topic = query.replace(/^ask\s*/, "").toLowerCase()
  const found = faq.find(item => item.id === topic || item.q.toLowerCase() === topic)
  if (!found) return null
  return <>{found.a}{" "}<Link href={`/about#${found.id}`}>Sources ↗</Link></>
}

type Props = { shortcuts: string[][]; close: () => void }

export default function Terminal({ shortcuts, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const output = useRef<HTMLDivElement>(null)
  const cursor = useRef(0)
  const [lines, setLines] = useState<{ name: string; reply: ReactNode }[]>([])

  useEffect(() => {
    dialog.current?.showModal()
    input.current?.focus()
  }, [])
  useEffect(() => {
    if (output.current) output.current.scrollTop = output.current.scrollHeight
    cursor.current = lines.length
  }, [lines])

  function choices(names: string[]) {
    return <div className="command-list">{names.map(name =>
      <button key={name} onClick={() => run(name)}>{name}</button>)}</div>
  }

  function respond(name: string): ReactNode {
    switch (name) {
      case "help": return <>Pick a command or use ↑ and ↓ for history.{choices(commands)}</>
      case "whoami": return <>I am him.{"\n"}{answer("aaryan-singh")}</>
      case "agi":
      case "singularity": return <>You’re talking to the singularity. <Link href="/contact">Send a prompt ↗</Link></>
      case "ask": return <>Choose a topic or type “ask linkme”.{choices(topics)}</>
      case "projects": return <>{profile.projects.map(p => <a key={p.name} href={p.url}>{p.name} ↗{"\n"}</a>)}<Link href="/projects">All projects →</Link></>
      case "contact": return <a href={`mailto:${profile.email}`}>{profile.email}</a>
      case "github": return <a href="https://github.com/maskjelly">github.com/maskjelly ↗</a>
      case "keys": return shortcuts.map(([key,label]) => key+"  "+label).join("\n") + "\nMusic · A S D F G H to play, L to loop, Esc to stop."
      case "sudo": return "Nice try."
      default: return answer(name) ?? <>Unknown command. Try <button onClick={() => run("help")}>help</button>.</>
    }
  }

  function run(value: string) {
    const name = value.trim().toLowerCase()
    if (name === "exit") return dialog.current?.close()
    if (!name) return
    if (input.current) {
      input.current.value = ""
      input.current.focus()
    }
    if (name === "clear") return setLines([])
    const reply = respond(name)
    setLines(previous => [...previous.slice(-49), {name, reply}])
  }

  return (
    <dialog className="pad-terminal" ref={dialog} onClose={close} aria-label="Portfolio terminal"
      onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
      <section>
        <header>maskjelly@whiteye<button onClick={() => dialog.current?.close()} aria-label="Close terminal"><X size={20}/></button></header>
        <div ref={output} role="log">
          <p>Try a command</p>
          {choices(commands)}
          {lines.map(({ name, reply }, index) => <div className="reply" key={index}>$ {name}{"\n"}{reply}</div>)}
        </div>
        <form onSubmit={event => { event.preventDefault(); run(input.current?.value ?? "") }}>
          <span aria-hidden="true">~ $</span>
          <input ref={input} aria-label="Command" name="command" autoComplete="off" spellCheck={false} autoCapitalize="none"
            maxLength={160} onKeyDown={event => {
              if (!["ArrowUp", "ArrowDown"].includes(event.key)) return
              event.preventDefault()
              cursor.current = Math.min(lines.length, Math.max(0, cursor.current + (event.key === "ArrowUp" ? -1 : 1)))
              event.currentTarget.value = lines[cursor.current]?.name ?? ""
            }} />
        </form>
      </section>
    </dialog>
  )
}
