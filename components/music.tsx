"use client"

import { Volume2, VolumeX } from "lucide-react"
import { useEffect, useRef, useState } from "react"

// A slow four-bar loop. Schedule one bar ahead on the audio clock.
function play() {
  const context = new AudioContext()
  const chords = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 62]]
  const beat = 60 / 72
  let bar = 0
  let next = context.currentTime + 0.05

  function note(midi: number, start: number, volume: number) {
    const wave = context.createOscillator()
    const gain = context.createGain()
    wave.frequency.value = 440 * 2 ** ((midi - 69) / 12)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(volume, start + 0.09)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 4)
    wave.connect(gain).connect(context.destination)
    wave.start(start)
    wave.stop(start + 4)
  }

  function schedule() {
    if (next < context.currentTime) next = context.currentTime
    while (next < context.currentTime + beat * 4) {
      const chord = chords[bar % chords.length]
      chord.forEach((key, i) => note(key, next + beat * i / 2, 0.048))
      note(chord[bar % 2 ? 2 : 3] + 12, next + beat * 2.5, 0.022)
      if (bar % 2 === 0) note(chord[2] + 12, next + beat * 3, 0.015)
      next += beat * 4
      bar++
    }
  }
  schedule()
  const timer = window.setInterval(schedule, 1000)
  return () => {
    window.clearInterval(timer)
    void context.close()
  }
}

export function Music() {
  const stop = useRef<ReturnType<typeof play> | null>(null)
  const [playing, setPlaying] = useState(false)
  useEffect(() => () => stop.current?.(), [])

  function toggle() {
    if (stop.current) {
      stop.current()
      stop.current = null
    } else {
      stop.current = play()
    }
    setPlaying(!!stop.current)
  }

  const label = playing ? "Stop music" : "Play music"
  return (
    <button type="button" title={label} aria-label={label} onClick={toggle}>
      {playing ? <Volume2 /> : <VolumeX />}
    </button>
  )
}
