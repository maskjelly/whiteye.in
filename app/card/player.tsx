"use client"

import { useEffect, useRef, useState } from "react"
import { river } from "@/lib/river"
import "./player.css"

// The interactive railway opens from the share poster. The canvas is cropped
// from 16:9 to the share image's aspect ratio, leaving the title at full resolution.
const start = 5.45
const moon = .786

export function Player({ poster, description }: { poster: string; description: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const pauseControl = useRef<HTMLButtonElement>(null)
  const lightControl = useRef<HTMLButtonElement>(null)
  const [daylight, setDaylight] = useState(false)
  const [paused, setPaused] = useState(true)

  useEffect(() => {
    const el = canvas.current!
    if (!el.getContext("2d")) return
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const title = new Image()
    let day = false
    let scene = river(el, 480, day, false, moon)
    let time = start
    let last = 0
    let frame = 0
    let ready = false
    let visible = false
    let stopped = motion.matches

    function tick(now: number) {
      if (now - last >= 1000 / 30 - 1) {
        time += Math.min(now - last, 100) / 1000
        last = now
        scene.draw(time)
      }
      frame = requestAnimationFrame(tick)
    }

    function sync() {
      cancelAnimationFrame(frame)
      setPaused(stopped)
      if (ready && visible && !stopped && !document.hidden) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }

    function preference() {
      stopped = motion.matches
      sync()
    }

    function toggle() {
      stopped = !stopped
      sync()
    }

    function switchLight() {
      day = !day
      setDaylight(day)
      scene = river(el, 480, day, false, moon)
      scene.draw(time)
    }

    function interact(event: MouseEvent) {
      const rect = el.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width
      const y = (event.clientY - rect.top) / rect.height
      if (!stopped) scene.burst(x, y, time)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(el)
    const button = pauseControl.current!
    const light = lightControl.current!
    light.addEventListener("click", switchLight)
    button.addEventListener("click", toggle)
    el.addEventListener("click", interact)
    motion.addEventListener("change", preference)
    document.addEventListener("visibilitychange", sync)
    title.onload = () => {
      scene.draw(time)
      ready = true
      el.parentElement!.dataset.ready = "true"
      sync()
    }
    title.src = "/card/title.png"
    return () => {
      title.onload = null
      cancelAnimationFrame(frame)
      observer.disconnect()
      light.removeEventListener("click", switchLight)
      button.removeEventListener("click", toggle)
      el.removeEventListener("click", interact)
      motion.removeEventListener("change", preference)
      document.removeEventListener("visibilitychange", sync)
    }
  }, [])

  return (
    <main className="card-player">
      <link rel="preload" as="image" href="/card/title.png" />
      <div className="card-stage" style={{ backgroundImage: `url(${poster})` }}>
        <canvas ref={canvas} role="img" aria-label={description} />
        <a href="https://whiteye.in/" target="_blank" rel="noopener" aria-label="Open whiteye.in" />
        <button type="button" ref={lightControl} className="card-light"
          title={daylight ? "Switch to moonlight" : "Switch to daylight"}
          aria-label={daylight ? "Switch to moonlight" : "Switch to daylight"} />
        <button type="button" ref={pauseControl} className="card-pause" aria-label={paused ? "Play animation" : "Pause animation"}>
          {paused ? "▶" : "Ⅱ"}
        </button>
      </div>
    </main>
  )
}
