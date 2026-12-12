"use client"

import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Gamepad2, Music2, Repeat2, SunMoon, SquareTerminal, Shuffle } from "lucide-react"
import { toggleTheme } from "./theme"
import { StarTrails } from "./room-tools"
import { notes, play } from "./music"
import "./keypad.css"

const shortcuts = [
  ["T", "Theme"], ["M", "Music"], ["G", "Star Trails"],
  ["R", "Random read"], ["K", "Terminal"], ["X", "Windows XP"],
]
const colors = ["ivory", "ivory", "ivory", "graphite", "graphite", "orange"]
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

const Terminal = lazy(() => import("./portfolio-terminal"))

function BeatLights({ player }: { player: ReturnType<typeof play> }) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => setStep(player.step()), 70)
    return () => clearInterval(timer)
  }, [player])
  const recorded = player.recorded()
  return <div className="loop-lights" aria-hidden="true">
    {Array.from({length:8}, (_,i) => <i key={i} data-lit={step === i} data-note={recorded.includes(i)} />)}
  </div>
}

export function Keypad({ essays }: { essays: string[] }) {
  const router = useRouter()
  function shuffle() {
    let last = null
    try { last = sessionStorage.getItem("whiteye-last-essay") } catch { /* Storage disabled */ }
    const options = essays.filter(slug => slug !== last)
    const slug = options[Math.floor(Math.random() * options.length)] ?? essays[0]
    try { sessionStorage.setItem("whiteye-last-essay", slug) } catch { /* Storage disabled */ }
    router.push(`/blog/${slug}`)
  }

  const [time, setTime] = useState("--:--:--")
  const [selected, setSelected] = useState<number | null>(null)
  const [volume, setVolume] = useState(55)
  const [adjusting, setAdjusting] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [loop, setLoop] = useState(false)
  const [terminal, setTerminal] = useState(false)
  const [pressed, setPressed] = useState(-1)
  const player = useRef<ReturnType<typeof play> | null>(null)
  const keypad = useRef<HTMLDivElement>(null)
  const stopButton = useRef<HTMLButtonElement>(null)
  const musicButton = useRef<HTMLButtonElement>(null)
  const loopButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const tick = () => setTime(clock.format(new Date()))
    tick()
    const timer = window.setInterval(tick,1000)
    return () => {
      clearInterval(timer)
      player.current?.stop()
    }
  }, [])

  useEffect(() => {
    let reset: number
    function press(e: KeyboardEvent) {
      if (e.repeat || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey ||
        document.querySelector("dialog[open]") || (e.target as Element)?.closest?.("input:not([type=range]),textarea,[contenteditable]")) return
      const key = e.key.toUpperCase()
      if (playing && (key === "M" || key === "ESCAPE")) {
        e.preventDefault()
        stopButton.current?.click()
        return
      }
      const board = keypad.current
      if (!board || board.getBoundingClientRect().bottom < 0) return
      if (playing && key === "L") {
        e.preventDefault()
        loopButton.current?.click()
        return
      }
      const index = (playing ? notes : shortcuts).findIndex(([shortcut]) => shortcut === key)
      if (index < 0) return
      e.preventDefault()
      board.querySelectorAll<HTMLElement>(playing ? ".note-key" : ".pad-key")[index].click()
      if (key === "M") return
      setPressed(index)
      clearTimeout(reset)
      reset = window.setTimeout(() => setPressed(-1), 230)
    }
    window.addEventListener("keydown",press)
    return () => {
      clearTimeout(reset)
      window.removeEventListener("keydown",press)
    }
  }, [playing])

  function music() {
    if (player.current) {
      player.current.stop()
      player.current = null
    } else {
      player.current = play(volume)
    }
    setLoop(false)
    setSelected(null)
    setPressed(-1)
    setPlaying(!!player.current)
    requestAnimationFrame(() => {
      const button = player.current ? stopButton : musicButton
      button.current?.focus({ preventScroll: true })
    })
  }

  const keys = [
    <button type="button" key="theme" className="pad-key" onClick={toggleTheme}><Cap icon={<SunMoon />} label="Theme" /></button>,
    <button ref={musicButton} type="button" key="music" className="pad-key" onClick={music}><Cap icon={<Music2 />} label="Music" /></button>,
    <StarTrails key="game" trigger={<Cap icon={<Gamepad2 />} label="Game" />} />,
    <button type="button" className="pad-key" key="shuffle" onClick={shuffle} aria-label="Shuffle essays"><Cap icon={<Shuffle />} label="Shuffle" /></button>,
    <button type="button" key="shell" className="pad-key" onClick={() => setTerminal(true)}><Cap icon={<SquareTerminal />} label="Terminal" /></button>,
    <Link href="/xp" className="pad-key" key="xp"><Cap icon={<WindowMark />} label="Win XP" /></Link>,
  ]
  function hit(i: number) {
    player.current?.hit(i, loop)
  }

  const active = pressed >= 0 ? pressed : selected

  return (
    <div className="instrument" role="group" aria-label="Interactive shortcut keyboard">
      <div className="pad-body">
        <div className="console-top">
          {playing ? (
            <button className="pad-display stop-music" aria-label="Stop music" title="Stop music (M or Esc)" onClick={music} ref={stopButton}>
              <span>{adjusting ? `Vol ${volume}%` : "■ Stop"}</span>
              <i className="meter on">{[7,12,5,14,9].map(n=><b key={n} style={{height:n+"%"}} />)}</i>
            </button>
          ) : <div className="pad-display" aria-hidden="true">
            {adjusting ? <span>Vol {volume}%</span> : active !== null ?
              <span>{shortcuts[active][0]} · {shortcuts[active][1]}</span> :
              <><span>{time}</span><small>IST</small></>}
            <i className="meter">{[7,12,5,14,9].map(n=><b key={n} style={{height:n+"%"}} />)}</i>
          </div>}
          {playing ?
            <button ref={loopButton} className="loop-toggle" title="Loop your notes (L)" aria-pressed={loop} onClick={() => {
              if (loop) player.current?.clear()
              setLoop(!loop)
            }}>
              <Repeat2 />{loop ? "Clear" : "Loop"}
            </button>
            : <div className="grille" aria-hidden="true" />}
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
        <div ref={keypad} className="key-bed" data-jam={playing}>
          {keys.map((key,i) =>
            <div className="switch" data-color={colors[i]} hidden={playing} key={shortcuts[i][0]} data-down={pressed === i}
              title={shortcuts[i].join(" · ")}
              onPointerEnter={e=>{ if(e.pointerType==="mouse")setSelected(i) }} onPointerLeave={()=>setSelected(null)}
              onFocus={()=>setSelected(i)} onBlur={()=>setSelected(null)}>
              {key}
            </div>)}
          {playing && notes.map(([letter,name],i) => (
            <div className="switch" data-color={colors[i]} key={name} data-down={pressed === i}>
              <button className="pad-key note-key" aria-label={`Play ${name} with ${letter}`} onPointerDown={e=>{
                if (e.button === 0) hit(i)
              }} onClick={e=>{ if(e.detail === 0) hit(i) }}>
                <Cap icon={<strong>{name}</strong>} label={letter} />
              </button>
            </div>
          ))}
        </div>
        {playing && player.current ?
          <div className="pad-etching jam-footer"><span>{loop ? "Recording" : "Play the keys"}</span>
            <BeatLights player={player.current} />
          </div> :
        <div className="pad-etching" aria-hidden="true"><span>whiteye</span><i/><i/><i/></div>}
      </div>
      {terminal && <Suspense fallback={null}><Terminal shortcuts={shortcuts} close={()=>setTerminal(false)} /></Suspense>}
    </div>
  )
}
