// A 270-line pixel landscape. Keep all the scenery in integer coordinates,
// including the little pieces of the train reflected in the water.
const H = 270
const rail = 174
const bank = 154
const { sin, cos, round, abs, sqrt, PI } = Math

function dice(seed: number) {
  return (range: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor(seed / 4294967296 * range)
  }
}

function paint(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!
  c.imageSmoothingEnabled = false
  function box(x: number, y: number, w: number, h: number, fill: string | CanvasGradient) {
    c.fillStyle = fill
    c.fillRect(round(x), round(y), round(w), round(h))
  }
  function oval(x: number, y: number, rx: number, ry: number, color: string) {
    for (let j = -ry; j <= ry; j++) {
      const r = round(rx * sqrt(1 - (j / ry) ** 2))
      box(x - r, y + j, 2 * r + 1, 1, color)
    }
  }
  function glow(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + "00")
    box(x - r, y - r, r * 2, r * 2, g)
  }
  function ramp(top: number, height: number, colors: string[]) {
    const g = c.createLinearGradient(0, top, 0, top + height)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    box(0, top, canvas.width, height, g)
  }
  return { c, box, oval, glow, ramp }
}

function layer(w: number, h = H) {
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  return { canvas, ...paint(canvas) }
}

function sky(w: number, x: number, day: boolean) {
  const { canvas, box, oval, glow, ramp } = layer(w, bank)
  const rand = dice(291)
  ramp(0, bank, day
    ? ["#276bb3", "#4da6d5", "#8cd9e5", "#ffedbb", "#ffc88b"]
    : ["#110f36", "#2e2366", "#634298", "#e27096", "#ffbd80"])
  if (!day) {
    for (let i = 0; i < w * .55; i++) {
      box(rand(w), rand(105), 1, 1, ["#e5ccff80", "#ffd8bb", "#fff9dc55"][rand(3)])
    }
  }
  glow(x, 79, 115, day ? "#fff8b4ba" : "#ff956dcc")
  glow(x, 79, 54, "#ffca78aa")
  const r = day ? 25 : 34
  oval(x, 79, r, r, day ? "#fffde4" : "#ffda93")
  if (!day) {
    oval(x - 1, 77, 33, 32, "#fff2bd")
    for (let i = 0; i < 44; i++) {
      const angle = rand(628) / 100
      const d = 12 + rand(15)
      oval(x + cos(angle) * d, 78 + sin(angle) * d, rand(6) + 1, rand(4) + 1, "#ffcf8b55")
    }
    glow(x, 79, 44, "#fff9cedd")
  }
  return canvas
}

// Long, stepped banks of cloud, with the wind catching their lower edges.
function clouds(w: number, day: boolean) {
  const { canvas, box } = layer(w, bank)
  const rand = dice(15)
  for (let k = 0; k < 22; k++) {
    const y = rand(104) + 15
    const x = rand(w)
    const size = 10 + rand(42)
    const light = day ? "#ffffe5" : y < 75 ? "#c986ce" : "#ffb09a"
    const dark = day ? "#d5f3f3" : y < 75 ? "#7452a2" : "#b05e9b"
    for (let i = 0; i < size; i++) {
      const dx = rand(size * 2) - size
      const dy = rand(2 + round((size - abs(dx)) * .22))
      const width = rand(18) + 4
      for (const offset of [-w, 0, w]) {
        box(x + dx + offset, y - dy, width, dy + 1, dark)
        box(x + dx + offset, day ? y - dy : y, width, 1, light)
      }
    }
  }
  return canvas
}

function shore(w: number, moon: number, day: boolean) {
  const { canvas, box } = layer(w, bank)
  const rand = dice(738)
  const colors = day ? ["#979caa", "#608d9a", "#286377", "#163e56"] : ["#ac5487", "#783e7d", "#492966", "#261b48"]
  colors.forEach((color, i) => {
    let rough = 0
    for (let x = 0; x < w; x++) {
      const d = x - moon
      rough = rough * .85 + (rand(3) - 1) * .7
      const y = round(116 + i * 10 + 13 * cos(d / 39 + i * .87) + 5 * sin(d / 14 + i) + 2 * cos(x / 5) + rough)
      box(x, y, 1, bank, color)
      if (i > 1 && rand(2)) box(x, y - rand(4), 1, 5, color)
    }
  })
  for (let x = -4; x < w; x += rand(6) + 3) {
    const y = 151 - rand(7)
    const color = colors[3]
    box(x, y, 7, 14, color)
    box(x + 1, y - 1, 5, 1, day ? "#bd6252" : color)
    if (rand(7) === 0) box(x + 2, y - 5, 1, 6, color)
    for (let i = 0; i < 3; i++) {
      if (rand(3)) box(x + i * 2, y + 1 + rand(3), 1, 1, day ? "#efe3bb" : rand(2) ? "#ffab63" : "#fff3bd")
    }
  }
  return canvas
}

function express(day: boolean) {
  const { canvas, box } = layer(64 + 6 * 80, 25)
  const rand = dice(11)
  const ink = "#19132c", steel = day ? "#697292" : "#513a63", red = day ? "#c04338" : "#992e49"
  function bogies(x: number, width: number) {
    box(x, 19, width, 3, ink)
    box(x + 15, 21, width - 30, 3, ink)
    for (const start of [x + 4, x + width - 17]) {
      box(start, 21, 13, 3, ink)
      for (const dx of [0, 8]) {
        box(start + dx, 23, 5, 2, ink)
        box(start + dx + 1, 22, 3, 1, steel)
      }
    }
  }
  bogies(0, 64)
  box(1, 8, 60, 12, red)
  box(3, 5, 58, 4, red)
  box(4, 4, 56, 2, steel)
  box(5, 4, 54, 1, "#ffab73")
  for (let i = 0; i < 5; i++) box(34 + i * 3, 2, 2, 2, ink)
  box(23, 1, 10, 3, ink)
  box(4, 7, 7, 5, "#ffe897")
  box(6, 7, 1, 5, red)
  box(13, 6, 5, 14, ink)
  box(14, 7, 3, 5, "#f79764")
  box(1, 14, 60, 2, "#ffc57f")
  for (let x = 21; x < 51; x += 3) box(x, 8, 2, 5, "#4a233e")
  box(53, 7, 5, 5, ink)
  box(0, 13, 3, 2, "#ffface")
  for (let i = 0; i < 6; i++) {
    const x = 64 + i * 80
    bogies(x, 80)
    box(x - 3, 9, 3, 11, ink)
    box(x, 7, 77, 13, red)
    box(x + 1, 5, 75, 3, steel)
    box(x + 2, 5, 73, 1, day ? "#d4e4df" : "#e59285")
    box(x + 7, 8, 63, 9, "#392442")
    box(x, 17, 77, 2, "#ed8061")
    for (const dx of [2, 71]) {
      box(x + dx, 8, 4, 12, ink)
      box(x + dx + 1, 10, 2, 4, "#ff984e")
    }
    for (let j = 0; j < 8; j++) {
      const left = x + 8 + j * 8
      const lit = rand(8) !== 0
      box(left, 10, 6, 5, lit ? "#ffbd59" : steel)
      if (lit) box(left, 10, 6, 3, rand(3) ? "#fff0ae" : "#ffdc88")
      if (rand(3)) {
        const person = left + 1 + rand(3)
        box(person, 12, 2, 3, "#73374d")
        box(person - 1, 14, 4, 1, "#73374d")
      }
    }
  }
  return canvas
}

function bridge(w: number, day: boolean) {
  const { canvas, box } = layer(w)
  const ink = day ? "#17273f" : "#140e28"
  box(0, rail, w, 3, ink)
  box(0, rail + 3, w, 1, day ? "#ab6263" : "#693255")
  box(0, rail + 11, w, 2, ink)
  for (let x = 0; x < w; x++) {
    box(x, rail + 4 + abs(x % 14 - 7), 2, 1, ink)
    if (x % 14 === 0) box(x, rail + 4, 1, 7, ink)
  }
  for (let x = 12; x < w + 20; x += 84) {
    box(x - 11, 186, 22, 4, ink)
    box(x - 7, 190, 14, 24, ink)
    box(x - 7, 190, 2, 24, day ? "#455a72" : "#392146")
    box(x - 9, 211, 18, 4, ink)
    box(x - 6, 215, 14, 15, ink + "90")
    box(x - 8, 230, 17, 5, ink + "70")
  }
  return canvas
}

function reeds(w: number, day: boolean) {
  const { canvas, box } = layer(w)
  const rand = dice(184)
  for (let k = 0; k < 2; k++) {
    const ink = k ? "#0d091b" : day ? "#204956" : "#27143f"
    for (let x = 0; x < w; x++) {
      const y = 265 + k * 10 - 38 * Math.pow(abs(x / w - .62) * 1.6, 3) - 5 * sin(x / 23) - rand(6)
      box(x, y, 1, 80, ink)
      const h = rand(15) + 2
      const bend = rand(16) - 5
      for (let j = 0; j < h; j++) box(x + bend * (j / h) ** 2, y - j, 1, 2, ink)
      if (rand(12) === 1) box(x + bend, y - h - 4, 2, 5, ink)
    }
  }
  return canvas
}

export function river(canvas: HTMLCanvasElement, width: number, day: boolean, mobile: boolean, moonPosition = mobile ? .56 : .735) {
  const w = canvas.width = width
  canvas.height = H
  const { c, box, glow } = paint(canvas)
  const rand = dice(727)
  const moon = round(w * moonPosition)
  const air = sky(w, moon, day)
  const wind = clouds(w, day)
  const hills = shore(w, moon, day)
  const train = express(day)
  const reflection = layer(w, rail)
  const track = bridge(w, day)
  const grass = reeds(w, day)
  const water = layer(w, H - bank)
  water.ramp(0, H - bank, day ? ["#ffe6af", "#5eabbe", "#296799", "#182947"] : ["#ff987a", "#a14c8a", "#492969", "#1e143d"])
  const glints = Array.from({length: w}, () => ({ x: rand(w), y: rand(H - bank), phase: rand(300), size: rand(7) + 1 }))
  const stars = Array.from({length: 28}, () => ({ x: rand(w), y: rand(102), phase: rand(100) }))
  const flashes: { x: number; y: number; start: number }[] = []

  const loop = w + train.width + 85

  // Allow a full crossing to fit a short loop without speeding up the river.
  function draw(t: number, trainTime = t) {
    c.drawImage(air, 0, 0)
    if (!day) for (const { x, y, phase } of stars) {
      if (Math.hypot(x - moon, y - 79) < 36) continue
      const r = round(1 + sin(t * 2 + phase))
      box(x - r, y, 2 * r + 1, 1, "#fff8ca")
      box(x, y - r, 1, 2 * r + 1, "#fff8ca")
    }
    c.globalAlpha = day ? .84 : .63
    const dx = round(t * 2) % w
    c.drawImage(wind, dx, 0)
    c.drawImage(wind, dx - w, 0)
    c.globalAlpha = 1
    c.drawImage(hills, 0, 0)
    for (let i = 0; i < 7; i++) {
      const x = w + 60 - ((t * 11 + w * .52) % (w + 150)) + i * 9
      const y = 91 + 10 * sin(t * .35 + i * .24) + abs(3 - i) * 3
      const wing = round(sin(t * 6 + i) * 1.2)
      box(x, y, 3, 1, "#311937")
      box(x - 1, y + wing, 2, 1, "#311937")
      box(x + 2, y + wing, 2, 1, "#311937")
    }
    const engine = w + 58 - round((w * .46 + 58 + trainTime * 29) % loop)
    c.drawImage(water.canvas, 0, bank)
    c.drawImage(train, engine, rail - train.height)
    if (!day) {
      glow(engine, rail - 11, 19, "#ff943ee0")
      for (let i = 0; i < 48; i++) {
        c.globalAlpha = (48 - i) / 90
        box(engine - i, rail - 12 - i * .08, 1, 2 + i * .32, "#ffda82")
      }
      c.globalAlpha = 1
      box(engine, rail - 12, 3, 2, "#fffdd2")
    }
    reflection.c.drawImage(canvas, 0, 0)
    // Each row samples a different part of the sky or a passing window.
    c.globalAlpha = .47
    for (let y = rail - bank; y < H - bank; y++) {
      const shift = round((sin(y * 2.1 + t * 3) + sin(y * .57 - t * 2)) * (1 + y * .06))
      const source = y < 48 ? bank - 1 - y * 2 : rail - 1 - (y - 48) * .95
      c.drawImage(reflection.canvas, 0, round(source), w, 1, shift, bank + y, w, 1)
    }
    c.globalAlpha = 1
    for (const {x, y, phase, size} of glints) {
      const shimmer = sin(phase + t * 2.3)
      const lit = abs(x - moon) < 12 + y * .22 && shimmer > -.25
      box(x + 4 * shimmer, bank + y, size + (lit ? 4 : 0), 1, lit ? "#fff0aabd" : shimmer > 0 ? "#ffb69e66" : "#20143e40")
    }
    c.drawImage(track, 0, 0)
    const signal = round(w * .925)
    const metal = day ? "#273450" : "#160e2b"
    box(signal, 132, 2, 43, metal)
    box(signal - 4, 132, 1, 41, metal)
    for (let y = 134; y < rail; y += 4) box(signal - 4, y, 5, 1, metal)
    box(signal - 4, 119, 9, 18, metal)
    box(signal - 3, 118, 7, 20, metal)
    box(signal - 6, 137, 13, 2, metal)
    const stop = engine < signal && engine + train.width + 24 > signal
    const light = stop ? "#ff574b" : "#89ffc9"
    const sy = stop ? 123 : 132
    glow(signal, sy, 10, light + "a0")
    box(signal - 1, sy - 1, 3, 3, light)
    box(signal, sy, 1, 1, "#fff9cc")
    for (let i = 0; i < 5; i++) {
      const y = 216 + i * 2
      box(moon + 9 * sin(t + i), y, 4 + 3 * sin(t * 2 + i), 1, "#fff1af")
    }
    c.drawImage(grass, 0, 0)
    for (let i = 0; i < 32; i++) {
      const x = (i * 117) % w + 13 * sin(i + t * .6)
      const y = H - 12 - (i * 41 % 43) + 8 * cos(t + i)
      if (sin(t * 1.5 + i) > .35) {
        glow(x, y, 5, "#ffb04180")
        box(x, y, 1, 1, "#fffaa0")
      }
    }
    for (let i = flashes.length - 1; i >= 0; i--) {
      const { x, y, start } = flashes[i]
      const age = t - start
      if (age > 1.3) { flashes.splice(i, 1); continue }
      for (let j = 0; j < 19; j++) {
        const r = (1 - (1 - age / 1.3) ** 3) * (15 + j % 4 * 5)
        const a = j * PI * 2 / 19
        c.globalAlpha = 1 - age / 1.3
        box(x + r * cos(a), y + r * sin(a) + age * age * 16, 2, 2, j % 2 ? "#ff9a8b" : "#ffffbb")
      }
      c.globalAlpha = 1
    }
  }
  return { draw, trainPeriod: loop / 29, burst(x: number, y: number, start: number) {
    if (flashes.length < 8) flashes.push({x: x * w, y: y * H, start})
  } }
}
