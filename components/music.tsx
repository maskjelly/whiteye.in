"use client"

export const notes = [
  ["A", "C", 72], ["S", "D", 74], ["D", "E", 76],
  ["F", "G", 79], ["G", "A", 81], ["H", "C⁺", 84],
] as const

// A slow four-bar loop. Schedule one bar ahead on the audio clock.
export function play(volume = 70) {
  const context = new AudioContext()
  const master = context.createGain()
  master.gain.value = volume / 100
  master.connect(context.destination)
  const chords = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 62]]
  const beat = 60 / 72
  let bar = 0
  let next = context.currentTime + 0.05

  function note(midi: number, start: number, volume: number, attack = 0.09) {
    const wave = context.createOscillator()
    const gain = context.createGain()
    wave.frequency.value = 440 * 2 ** ((midi - 69) / 12)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(volume, start + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 4)
    wave.connect(gain).connect(master)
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
  // Quantize each tap to an eighth note. Keep only the last note in each slot.
  const step = beat / 2
  const pattern = new Map<number, number>()
  const origin = context.currentTime
  let nextStep = 0
  function pluck(index: number, at: number) {
    const midi = notes[index][2]
    note(midi, at, .12, .008)
    note(midi + 12, at, .022, .006)
  }
  const sequencer = window.setInterval(() => {
    const now = context.currentTime
    nextStep = Math.max(nextStep, Math.ceil((now - origin) / step))
    while (origin + nextStep * step < now + .09) {
      const index = pattern.get(nextStep % 8)
      if (index !== undefined) pluck(index, origin + nextStep * step)
      nextStep++
    }
  }, 40)
  return {
    hit(index: number, record: boolean) {
      const now = context.currentTime
      pluck(index, now)
      if (record) {
        const tick = Math.round((now - origin) / step)
        pattern.set(tick % 8, index)
        // The immediate pluck replaces this slot's first playback.
        nextStep = Math.max(nextStep, tick + 1)
      }
    },
    clear() { pattern.clear() },
    step() { return Math.floor((context.currentTime - origin) / step) % 8 },
    recorded() { return [...pattern.keys()] },
    volume(value: number) { master.gain.setTargetAtTime(value / 100, context.currentTime, .02) },
    stop() {
      window.clearInterval(timer)
      window.clearInterval(sequencer)
      void context.close()
    },
  }
}
