"use client"

import { X } from "lucide-react"
import { useRef, useState } from "react"
import { choices, hint, remaining, skies } from "@/lib/star-trails"
import "./room-tools.css"

export function StarTrails({ trigger }: { trigger: React.ReactNode }) {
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
      <button aria-label="Play Star Trails" title="Play Star Trails" className="pad-key" type="button"
        onClick={() => dialog.current?.showModal()}>{trigger}</button>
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
