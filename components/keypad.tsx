"use client"

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Gamepad2, Music2, Pause, SunMoon, SquareTerminal, Shuffle, X } from "lucide-react"
import { toggleTheme } from "./theme"
import { StarTrails } from "./room-tools"
import { play } from "./music"
import profile from "@/lib/resume-data.json"
import "./keypad.css"

const shortcuts = [
  ["T", "Theme"], ["M", "Music"], ["G", "Star Trails"],
  ["R", "Random read"], ["K", "Terminal"], ["X", "Windows XP"],
]
const clock = new Intl.DateTimeFormat("en-GB", {timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit"})

function Cap({ icon, label }: { icon: ReactNode; label: string }) {
  return <span className="key-sides"><span className="key-face">{icon}{label}</span></span>
}

function WindowMark() {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path d="M5 5q6-4 12-1l-3 11q-6-3-12 1Zm14 0q6 3 12-1l-3 11q-6 4-12 1ZM1.5 18q6-4 12-1l-3 11q-6-3-12 1Zm14 0q6 3 12-1l-3 11q-6 4-12 1Z" transform="translate(2 0) scale(.94)" />
    </svg>
  )
}

const commands: Record<string, string> = {
  help: "whoami  •  projects  •  contact  •  github  •  keys  •  clear  •  exit",
  whoami: profile.intro + " " + profile.summary.split(". ")[0] + ".",
  projects: profile.projects.map(p => p.name + "  " + p.url).join("\n"),
  contact: profile.email,
  github: "https://github.com/maskjelly",
  keys: shortcuts.map(([key,name])=>key+"  "+name).join("\n"),
  "sudo": "Nice try.",
}

function Terminal({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [lines, setLines] = useState<string[]>([])
  const output = useRef<HTMLDivElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
    dialog.current?.querySelector("input")?.focus()
  }, [])
  useEffect(() => { if (output.current) output.current.scrollTop = output.current.scrollHeight }, [lines])

  return (
    <dialog className="pad-terminal" ref={dialog} onClose={close} aria-label="Portfolio terminal"
      onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
      <section>
        <header>maskjelly@whiteye<button onClick={() => dialog.current?.close()} aria-label="Close terminal"><X size={20}/></button></header>
        <div ref={output} role="log">
          <p>Try a command</p>
          <div className="command-list">
            {["whoami","projects","contact","github","keys","clear"].map(name =>
              <button key={name} onClick={()=>run(name)}>{name}</button>)}
          </div>
          {lines.map((line,index)=><p key={index}>{line}</p>)}
        </div>
        <form onSubmit={event=>{
          event.preventDefault()
          const input = event.currentTarget.elements.namedItem("command") as HTMLInputElement
          run(input.value)
          input.value = ""
        }}>
          <span aria-hidden="true">~ $</span><input aria-label="Command" name="command" autoComplete="off" spellCheck={false} autoCapitalize="none" />
        </form>
      </section>
    </dialog>
  )

  function run(value: string) {
    const name = value.trim().toLowerCase()
    if (name === "exit") return dialog.current?.close()
    dialog.current?.querySelector("input")?.focus()
    if (name === "clear") return setLines([])
    if (!name) return
    const reply = Object.hasOwn(commands,name) ? commands[name] : "Unknown command. Try help."
    setLines(previous => [...previous.slice(-49), "$ " + name + "\n" + reply])
  }
}

export function Keypad({ essays }: { essays: string[] }) {
  const router = useRouter()
  function shuffle() {
    const slug = essays[Math.floor(Math.random() * essays.length)]
    router.push(`/blog/${slug}`)
  }

  const [time, setTime] = useState("--:--:--")
  const [selected, setSelected] = useState<number | null>(null)
  const [volume, setVolume] = useState(55)
  const [adjusting, setAdjusting] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [terminal, setTerminal] = useState(false)
  const [pressed, setPressed] = useState(-1)
  const player = useRef<ReturnType<typeof play> | null>(null)
  const keypad = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const tick = () => setTime(clock.format(new Date()))
    tick()
    const timer = window.setInterval(tick,1000)
    let reset: number
    function press(e: KeyboardEvent) {
      if (e.repeat || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey ||
        document.querySelector("dialog[open]") || (e.target as Element)?.closest?.("input,textarea,[contenteditable]")) return
      const index = shortcuts.findIndex(([key]) => key === e.key.toUpperCase())
      const board = keypad.current
      if (index < 0 || !board || board.getBoundingClientRect().bottom < 0) return
      e.preventDefault()
      board.querySelectorAll<HTMLElement>(".pad-key")[index].click()
      setPressed(index)
      clearTimeout(reset)
      reset = window.setTimeout(() => setPressed(-1), 230)
    }
    window.addEventListener("keydown",press)
    return () => {
      clearInterval(timer)
      clearTimeout(reset)
      window.removeEventListener("keydown",press)
      player.current?.stop()
    }
  }, [])

  function music() {
    if (player.current) {
      player.current.stop()
      player.current = null
    } else {
      player.current = play(volume)
    }
    setPlaying(!!player.current)
  }

  const keys = [
    <button type="button" key="theme" className="pad-key" onClick={toggleTheme}><Cap icon={<SunMoon />} label="Theme" /></button>,
    <button type="button" key="music" className="pad-key" aria-pressed={playing} onClick={music}><Cap icon={playing ? <Pause /> : <Music2 />} label={playing ? "Stop" : "Music"} /></button>,
    <StarTrails key="game" trigger={<Cap icon={<Gamepad2 />} label="Game" />} />,
    <button type="button" className="pad-key" key="shuffle" onClick={shuffle} aria-label="Shuffle essays"><Cap icon={<Shuffle />} label="Shuffle" /></button>,
    <button type="button" key="shell" className="pad-key" onClick={() => setTerminal(true)}><Cap icon={<SquareTerminal />} label="Terminal" /></button>,
    <Link href="/xp" className="pad-key" key="xp"><Cap icon={<WindowMark />} label="Win XP" /></Link>,
  ]
  const active = pressed >= 0 ? pressed : selected

  return (
    <div className="instrument" role="group" aria-label="Interactive shortcut keyboard">
      <div className="pad-body">
        <div className="console-top">
          <div className="pad-display" aria-hidden="true">
            {adjusting ? <span>Vol {volume}%</span> : active !== null ?
              <span>{shortcuts[active][0]} · {shortcuts[active][1]}</span> :
              <><span>{time}</span><small>IST</small></>}
            <i className={playing ? "meter on" : "meter"}>{[7,12,5,14,9].map(n=><b key={n} style={{height:n+"%"}} />)}</i>
          </div>
          <div className="grille" aria-hidden="true" />
          <div className="dial" style={{"--angle": `${volume * 2.7 - 135}deg`} as CSSProperties}>
            <span aria-hidden="true" />
            <input type="range" aria-label="Music volume" title="Drag to adjust music volume" value={volume} min="0" max="100"
              onPointerEnter={()=>setAdjusting(true)} onPointerLeave={()=>setAdjusting(false)}
              onFocus={()=>setAdjusting(true)} onBlur={()=>setAdjusting(false)}
              onChange={event=>{
                const next = Number(event.target.value)
                setVolume(next)
                setAdjusting(true)
                player.current?.volume(next)
              }} />
          </div>
        </div>
        <div ref={keypad} className="key-bed">
          {keys.map((key,i) =>
            <div className="switch" key={shortcuts[i][0]} data-down={pressed === i}
              title={shortcuts[i].join(" · ")}
              onPointerEnter={e=>{ if(e.pointerType==="mouse")setSelected(i) }} onPointerLeave={()=>setSelected(null)}
              onFocus={()=>setSelected(i)} onBlur={()=>setSelected(null)}>
              {key}
            </div>)}
        </div>
        <div className="pad-etching" aria-hidden="true"><span>whiteye</span><i/><i/><i/></div>
      </div>
      {terminal && <Terminal close={()=>setTerminal(false)} />}
    </div>
  )
}
