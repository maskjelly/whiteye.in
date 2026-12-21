"use client"

import { useEffect, useRef } from "react"

type Day = { count: number; level: number }
type Strand = { angle: number; reach: number; bend: number; phase: number; level: number }

const TURN = Math.PI * 2
const PUPIL = 0.3
const OPENING = 1800
// Silver, quiet day to busiest day. Alpha grows with the level.
const SILVER = ["96,110,126", "128,144,161", "164,180,196", "204,216,227", "244,248,252"]
const ALPHA = [0.3, 0.32, 0.36, 0.42, 0.5]
// Overlaps only build up between separate strokes, so each level is drawn in layers.
const LAYERS = 9

// Deterministic, so the eye is the same on every visit.
function random(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function weave(days: Day[]) {
  const peak = Math.max(1, ...days.map(day => day.count))
  const step = TURN / days.length
  return days.flatMap(({ count, level }, i) => {
    const activity = Math.sqrt(count / peak)
    return Array.from({ length: 16 + level * 3 }, (_, n): Strand => {
      const r = (k: number) => random(i * 41 + n * 7 + k)
      return {
        angle: i * step + r(1) * step * 1.5 - step * .25,
        reach: Math.min(1, .56 + .16 * r(2) * r(6) + activity * .44 * (.45 + .55 * r(3))),
        bend: (r(4) - .5) * .1,
        phase: r(5) * TURN,
        level: n < 12 ? 0 : level,
      }
    })
  })
}

/** An eye rising from the bottom edge of its container. It opens on load and watches the pointer. */
export function Iris({ days }: { days: Day[] }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext("2d")
    if (!element || !context) return

    const strands = weave(days)
    const still = matchMedia("(prefers-reduced-motion: reduce)")
    const gaze = { x: 0, y: 0, toX: 0, toY: 0 }
    let width = 0
    let height = 0
    let R = 0
    let midX = 0
    let midY = 0
    let opened = still.matches ? 1 : 0
    let started = 0
    let frame = 0

    function draw() {
      const c = context!
      const pupil = PUPIL + (1 - opened) * .56
      // The pupil moves inside a fixed outer edge, as it does in an eye.
      const at = (angle: number, radius: number) => {
        const shift = (1 - radius) * R
        const a = angle - Math.PI / 2
        return [midX + Math.cos(a) * radius * R + gaze.x * shift, midY + Math.sin(a) * radius * R + gaze.y * shift] as const
      }
      c.clearRect(0, 0, width, height)
      const px = midX + gaze.x * R * (1 - pupil)
      const py = midY + gaze.y * R * (1 - pupil)

      c.lineCap = "round"
      c.lineWidth = Math.max(.6, R / 560)
      for (let level = 0; level < SILVER.length; level++) {
        const paint = c.createRadialGradient(px, py, pupil * R, midX, midY, R)
        const tone = (alpha: number) => `rgba(${SILVER[level]},${alpha * ALPHA[level]})`
        paint.addColorStop(0, tone(.12))
        paint.addColorStop(.1, tone(.75))
        paint.addColorStop(.3, tone(1))
        paint.addColorStop(.75, tone(.6))
        paint.addColorStop(1, tone(.1))
        c.strokeStyle = paint
        for (let layer = 0; layer < LAYERS; layer++) {
          c.beginPath()
          for (let s = layer; s < strands.length; s += LAYERS) {
            const strand = strands[s]
            // Nothing below the horizon is ever seen.
            if (strand.level !== level || Math.cos(strand.angle) < -.3) continue
            const end = Math.max(pupil + .02, strand.reach)
            for (let k = 0; k <= 7; k++) {
              const t = k / 7
              const [x, y] = at(strand.angle + Math.sin(t * 4.4 + strand.phase) * strand.bend * (1 - t * .45), pupil + (end - pupil) * t)
              if (k) c.lineTo(x, y)
              else c.moveTo(x, y)
            }
          }
          c.stroke()
        }
      }

      const well = c.createRadialGradient(px, py, pupil * R * .93, px, py, pupil * R * 1.16)
      well.addColorStop(0, "rgba(7,9,11,1)")
      well.addColorStop(1, "rgba(7,9,11,0)")
      c.fillStyle = well
      c.beginPath()
      c.arc(px, py, pupil * R * 1.16, 0, TURN)
      c.fill()
    }

    function tick(now: number) {
      frame = 0
      started ||= now
      if (opened < 1) opened = 1 - Math.pow(1 - Math.min(1, (now - started) / OPENING), 4)
      gaze.x += (gaze.toX - gaze.x) * .08
      gaze.y += (gaze.toY - gaze.y) * .08
      draw()
      if (opened < 1 || Math.hypot(gaze.toX - gaze.x, gaze.toY - gaze.y) > .0008) request()
    }
    function request() {
      frame ||= requestAnimationFrame(tick)
    }

    const resize = new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect)
      R = Math.min(height * .8, Math.max(width * .5, Math.min(width * .95, height * .52)))
      // On narrow screens the text spans the page, so the eye stays below it.
      const text = element.parentElement?.lastElementChild
      if (width < 1000 && text) {
        R = Math.min(R, element.getBoundingClientRect().bottom - text.getBoundingClientRect().bottom)
      }
      midX = width / 2
      midY = height + R * .02
      const ratio = Math.min(2, devicePixelRatio || 1)
      element.width = Math.round(width * ratio)
      element.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      draw()
      request()
    })
    resize.observe(element)

    function look(event: PointerEvent) {
      if (event.pointerType !== "mouse" || still.matches) return
      const box = element!.getBoundingClientRect()
      if (box.bottom < 0) return
      const x = event.clientX - box.left - midX
      const y = event.clientY - box.top - midY
      const distance = Math.hypot(x, y) || 1
      const pull = Math.min(1, distance / R) * .17
      gaze.toX = x / distance * pull
      gaze.toY = y / distance * pull
      request()
    }
    addEventListener("pointermove", look, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      removeEventListener("pointermove", look)
    }
  }, [days])

  return <canvas ref={canvas} className="iris" aria-hidden="true" />
}
