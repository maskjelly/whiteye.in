"use client"

import { Check, Gamepad2, Palette, Pause, Play, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { choices, hint, remaining, skies } from "@/lib/star-trails"
import "./room-tools.css"

const styles = [
  { id: "monsoon", name: "Monsoon", colors: ["#152752", "#178d98", "#bce6e8", "#f95936"] },
  { id: "original", name: "Night train", colors: ["#301454", "#834bae", "#f59069", "#ffde99"] },
  { id: "handheld", name: "Pocket green", colors: ["#286352", "#6fa765", "#add769", "#f0f8ae"] },
  { id: "print", name: "Newsprint", colors: ["#513047", "#bd4c39", "#ec9650", "#ffe1a4"] },
]

function StylePicker() {
  const [active, setActive] = useState("monsoon")
  const [open, setOpen] = useState(false)
  const picker = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    setActive(document.documentElement.dataset.art ?? "monsoon")
    const outside = (event: PointerEvent) => {
      if (!picker.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", outside)
    return () => document.removeEventListener("pointerdown", outside)
  }, [])

  function choose(id: string) {
    const root = document.documentElement
    root.dataset.art = id
    try {
      if (!localStorage.getItem("whiteye-theme")) root.dataset.theme = id === "monsoon" ? "day" : "night"
    } catch { /* Keep the current theme. */ }
    setActive(id)
    setOpen(false)
    toggle.current?.focus()
    try { localStorage.setItem("whiteye-art", id) } catch { /* Session only */ }
  }

  return (
    <div className="art-picker" ref={picker} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }} onKeyDown={event => {
      if (event.key === "Escape") {
        setOpen(false)
        toggle.current?.focus()
      }
    }}>
      <button type="button" ref={toggle} title="Change scene" aria-label="Change scene" aria-expanded={open}
        aria-controls="art-choices" onClick={() => setOpen(!open)}><Palette /></button>
      <div hidden={!open} id="art-choices" role="group" aria-label="Scenes">
        {styles.map(({ id, name, colors }) => (
          <button key={id} type="button" aria-pressed={active === id} onClick={() => choose(id)}>
            <span aria-hidden="true">{colors.map(color => <i key={color} style={{ background: color }} />)}</span>
            {name}
            {active === id && <Check size={16} />}
          </button>
        ))}
      </div>
    </div>
  )
}

function StarTrails() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [level, setLevel] = useState(0)
  const [path, setPath] = useState<number[]>([])
  const [guide, setGuide] = useState<number | null>(null)
  const [message, setMessage] = useState("")
  const sky = skies[level]
  const left = remaining(sky, path)
  const valid = choices(sky, path)
  const solved = left.length === 0
  const final = level === skies.length - 1

  function move(next: number[]) {
    setPath(next)
    setGuide(null)
    setMessage("")
  }

  function showHint() {
    const next = hint(sky, path)
    if (next === undefined) setMessage("No route left. Undo a step or restart.")
    else {
      setGuide(next)
      setMessage("")
    }
  }

  return (
    <>
      <button aria-label="Play Star Trails" title="Play Star Trails" type="button"
        onClick={() => dialog.current?.showModal()}><Gamepad2 /></button>
      <dialog className="star-game" ref={dialog} aria-labelledby="game-title"
        onClick={e => { if (e.target === e.currentTarget) dialog.current?.close() }}>
        <div className="game-panel">
          <div className="game-titlebar">
            <h2 id="game-title">Star Trails</h2>
            <span>{level + 1} / {skies.length}</span>
            <button type="button" aria-label="Close game" onClick={() => dialog.current?.close()}><X /></button>
          </div>
          <p>Tap stars to trace every line in one stroke. You can revisit a star, but each line only once.</p>
          <div className="sky-map" role="group" aria-label={sky.name}>
            <svg viewBox="0 0 320 224" aria-hidden="true">
              {sky.lines.map(([a, b], i) => (
                <line key={i} x1={sky.stars[a][0]} y1={sky.stars[a][1]} x2={sky.stars[b][0]} y2={sky.stars[b][1]}
                  className={left.includes(sky.lines[i]) ? "unlit" : "lit"} />
              ))}
            </svg>
            {sky.stars.map(([x, y], i) => (
              <button type="button" key={i} aria-label={`Star ${i + 1}`}
                aria-pressed={path.at(-1) === i} aria-disabled={!valid.includes(i)}
                data-visited={path.includes(i)} data-hint={guide === i}
                style={{ left: `${x / 320 * 100}%`, top: `${y / 224 * 100}%` }}
                onClick={() => {
                  if (solved) return
                  if (valid.includes(i)) move([...path, i])
                  else setMessage("Follow an unused dotted line.")
                }}>
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="trail-status" role="status">
            {solved ? (final ? "All three constellations lit!" : `${sky.name} complete!`)
              : !valid.length ? "Dead end. Undo a step."
              : guide !== null ? <>Try the dashed ring.<span className="sr-only"> Star {guide + 1}.</span></>
              : message || (!path.length ? "Choose a starting star." : `${left.length} ${left.length === 1 ? "line" : "lines"} left`)}
          </div>
          <div className="trail-actions">
            {solved ? (
              <button onClick={() => { move([]); setLevel((level + 1) % skies.length) }}>
                {final ? "Play again" : "Next constellation →"}
              </button>
            ) : (
              <>
                <button disabled={!path.length} onClick={() => move(path.slice(0, -1))}>Undo</button>
                <button disabled={!path.length} onClick={() => move([])}>Restart</button>
                <button onClick={showHint}>Hint</button>
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  )
}

function MotionToggle() {
  const [paused, setPaused] = useState(true)
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    function sync() {
      const pref = document.documentElement.dataset.motion
      setPaused(pref ? pref === "paused" : reduced.matches)
    }
    sync()
    reduced.addEventListener("change", sync)
    return () => reduced.removeEventListener("change", sync)
  }, [])
  const label = paused ? "Play animation" : "Pause animation"
  return (
    <button type="button" aria-label={label} title={label} onClick={() => {
      document.documentElement.dataset.motion = paused ? "playing" : "paused"
      setPaused(!paused)
    }}>
      {paused ? <Play /> : <Pause />}
    </button>
  )
}

export function RoomTools() {
  return (
    <div className="room-tools">
      <StylePicker />
      <StarTrails />
      <MotionToggle />
    </div>
  )
}
