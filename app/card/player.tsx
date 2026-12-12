"use client"

import { useEffect, useState } from "react"
import { Pause, Play } from "lucide-react"
import "./player.css"

type PlayerProps = { poster: string; animation: string; description: string }

export function Player({ poster, animation, description }: PlayerProps) {
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setPlaying(!reduced.matches)
    sync()
    reduced.addEventListener("change", sync)
    return () => reduced.removeEventListener("change", sync)
  }, [])

  return (
    <main className="card-player">
      <div className="card-stage" style={{ backgroundImage: `url(${poster})` }}>
        <a href="https://whiteye.in/" target="_blank" rel="noopener" aria-label={description}
          style={{ backgroundImage: playing ? `url(${animation})` : undefined }} />
        <button className="card-pause" aria-label={playing ? "Stop animation" : "Play animation"}
          onClick={() => setPlaying(!playing)}>
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
      </div>
    </main>
  )
}
