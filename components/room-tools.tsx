"use client"

import { Check, X } from "lucide-react"
import { useRef, useState } from "react"
import { choices, dailySky, hint, puzzleDay, remaining, skies } from "@/lib/star-trails"
import "./room-tools.css"

const completionKey = "whiteye-star-trails-day"
type Daily = { day: number; sky: ReturnType<typeof dailySky>; path: number[]; done: boolean }

export function StarTrails({ trigger }: { trigger: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [level, setLevel] = useState(0)
  const [classicPath, setClassicPath] = useState<number[]>([])
  const [daily, setDaily] = useState<Daily>()
  const [playingDaily, setPlayingDaily] = useState(false)
  const [guide, setGuide] = useState<number | null>(null)
  const [message, setMessage] = useState("")
  const current = playingDaily ? daily : undefined
  const sky = current?.sky ?? skies[level]
  const path = current?.path ?? classicPath
  const left = remaining(sky, path)
  const valid = choices(sky, path)
  const solved = left.length === 0
  const final = level === skies.length - 1

  function switchMode(useDaily: boolean) {
    setPlayingDaily(useDaily)
    setGuide(null)
    setMessage("")
  }

  function open() {
    const day = puzzleDay()
    if (day !== daily?.day) {
      const puzzle = dailySky(day)
      let done = false
      try { done = localStorage.getItem(completionKey) === String(day) } catch { /* Session only */ }
      setDaily({ day, sky: puzzle, done, path: done ? puzzle.solution : [] })
      if (playingDaily) switchMode(true)
    }
    dialog.current?.showModal()
  }

  function move(next: number[]) {
    if (current) {
      const complete = next.length === sky.lines.length + 1
      if (complete && !current.done) {
        try { localStorage.setItem(completionKey, String(current.day)) } catch { /* Session only */ }
      }
      setDaily({ ...current, path: next, done: current.done || complete })
    } else setClassicPath(next)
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
      <button aria-label="Play Star Trails" title="Play Star Trails" className="pad-key" type="button"
        onClick={open}>{trigger}</button>
      <dialog className="star-game" ref={dialog} aria-labelledby="game-title"
        onClick={e => { if (e.target === e.currentTarget) dialog.current?.close() }}>
        <div className="game-panel">
          <div className="game-titlebar">
            <h2 id="game-title">Star Trails</h2>
            <button type="button" aria-label="Close game" onClick={() => dialog.current?.close()}><X /></button>
          </div>
          <div className="trail-modes" role="group" aria-label="Puzzle mode">
            <button type="button" aria-pressed={!playingDaily} onClick={() => switchMode(false)}>
              Classic · {level + 1}/{skies.length}
            </button>
            <button type="button" aria-pressed={playingDaily} onClick={() => switchMode(true)}
              title="New puzzle at midnight in Assam">
              {daily?.sky.name ?? "Daily"}
              {daily?.done && <><Check size={15} aria-hidden="true" /><span className="sr-only">Solved</span></>}
            </button>
          </div>
          <p>Connect the stars in one stroke. Use every line exactly once.</p>
          <div className="sky-map" role="group" aria-label={sky.name} data-solved={solved}>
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
            {solved ? (current ? "Daily solved! New puzzle at midnight IST." : final ? "All three constellations lit!" : `${sky.name} complete!`)
              : !valid.length ? "Dead end. Undo a step."
              : guide !== null ? <>Try the dashed ring.<span className="sr-only"> Star {guide + 1}.</span></>
              : message || (!path.length ? "Choose a starting star." : `${left.length} ${left.length === 1 ? "line" : "lines"} left`)}
          </div>
          <div className="trail-actions">
            {solved && current ? (
              <button onClick={() => move([])}>Replay daily</button>
            ) : solved ? (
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
