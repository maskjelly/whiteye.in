"use client"

import { useEffect, useRef, useState } from "react"
import { river } from "@/lib/river"
import { ArtFilters } from "./room-art"

const assam = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit",
})

export function Location() {
  const [time, setTime] = useState("")
  useEffect(() => {
    const tick = () => setTime(assam.format(new Date()))
    tick()
    const timer = window.setInterval(tick, 10000)
    return () => window.clearInterval(timer)
  }, [])
  return <div className="location"><span>Assam, India</span>{time && `${time} IST`}</div>
}

export function NightTrain() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = canvas.current!
    if (!el.getContext("2d")) return
    const root = document.documentElement
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    const game = document.querySelector<HTMLDialogElement>(".star-game")
    let scene: ReturnType<typeof river>
    let visible = false
    let frame = 0
    let previous = 0
    let time = 0
    let lastLayout = ""

    function animate(now: number) {
      if (now - previous >= 1000 / 30 - 1) {
        time += Math.min(now - previous, 100) / 1000
        previous = now
        scene.draw(time)
      }
      frame = requestAnimationFrame(animate)
    }
    function sync() {
      cancelAnimationFrame(frame)
      const width = Math.min(800, Math.round(270 * el.clientWidth / Math.max(el.clientHeight, 1)))
      if (width < 1) return
      const mobile = matchMedia("(orientation: portrait)").matches
      const day = root.dataset.theme === "day"
      const layout = [width, mobile, day].join("/")
      if (layout !== lastLayout) {
        scene = river(el, width, day, mobile)
        lastLayout = layout
        scene.draw(time)
      }
      const paused = root.dataset.motion ? root.dataset.motion === "paused" : reduced.matches
      if (!paused && visible && !document.hidden && !game?.open) {
        previous = performance.now()
        frame = requestAnimationFrame(animate)
      } else frame = 0
    }
    function burst(event: MouseEvent) {
      if (!frame) return
      const box = el.getBoundingClientRect()
      scene.burst((event.clientX - box.x) / box.width, (event.clientY - box.y) / box.height, time)
    }
    const resize = new ResizeObserver(sync)
    const settings = new MutationObserver(sync)
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
    resize.observe(el)
    settings.observe(root, { attributes: true, attributeFilter: ["data-theme", "data-motion", "data-art"] })
    if (game) settings.observe(game, { attributes: true, attributeFilter: ["open"] })
    view.observe(el)
    reduced.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    el.addEventListener("click", burst)
    sync()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      settings.disconnect()
      view.disconnect()
      reduced.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", sync)
      el.removeEventListener("click", burst)
    }
  }, [])

  return (
    <div className="landscape">
      <ArtFilters />
      <canvas ref={canvas} role="img" aria-label="A passenger train crossing the Brahmaputra in Assam" />
    </div>
  )
}
