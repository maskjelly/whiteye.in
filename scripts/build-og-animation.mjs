#!/usr/bin/env -S bun -i
// Renders the share card: a 1200 × 630 poster (og.png) and a looping animation of it (og.gif).
// The card is its own page, drawn here in the Monolith look, so it needs no build and
// does not depend on the homepage's markup. It needs Chromium and ffmpeg.
//
//   bunx playwright@1.66.0 install chromium            once (or set CHROME_PATH)
//   bun -i scripts/build-og-animation.mjs              writes public/og.png and public/og.gif
//   bun -i scripts/build-og-animation.mjs --out DIR    writes them to DIR instead, to look first
import { chromium } from "playwright-core@1.66.0"
import { execFileSync } from "node:child_process"
import { mkdir, mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { hash, lit, seeded, tessera } from "../components/monolith/tessera.ts"

const root = join(import.meta.dir, "..")
const flag = process.argv.indexOf("--out")
if (flag > 0 && !process.argv[flag + 1]) throw new Error("--out needs a directory.")
const out = flag > 0 ? resolve(process.argv[flag + 1]) : join(root, "public")

const WIDTH = 1200, HEIGHT = 630
const FPS = 20, FRAMES = 4 * FPS
const TILES = 8, PITCH = 20          // the axis: eight tiles that run off the bottom edge

const { name, experience: [job] } = await Bun.file(join(root, "lib/resume-data.json")).json()

// The night palette is the first one in globals.css.
const tokens = await Bun.file(join(root, "app/globals.css")).text()
function token(name) {
  const value = tokens.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"))?.[1]
  if (!value) throw new Error(`app/globals.css has no --${name}.`)
  return value
}
async function face(file) {
  const bytes = await Bun.file(join(root, "app/(site)/fonts", file)).arrayBuffer()
  return `url(data:font/woff2;base64,${Buffer.from(bytes).toString("base64")}) format("woff2")`
}
const text = value => value.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c])

// Cut the axis the way components/monolith/axis.tsx does.
const rand = seeded(hash("share card") + TILES)
const axis = Array.from({ length: TILES }, (_, i) => {
  const d = tessera(rand, 0, i * 8, 8, 1.5, 0.42)
  const rest = [1, 1, 1, .8, .62][Math.floor(rand() * 5)]
  return `<g data-tile="${i + 1}" style="--rest:${rest}"><path d="${d}"/><path class="face" d="${lit(d)}"/></g>`
}).join("")

const card = `<!doctype html>
<meta charset="utf-8">
<style>
  @font-face { font-family: Cinzel; font-weight: 400 900; src: ${await face("cinzel.woff2")}; }
  @font-face { font-family: Newsreader; font-weight: 200 800; src: ${await face("newsreader-normal.woff2")}; }
  * { margin: 0; box-sizing: border-box; }
  html, body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
  body {
    display: grid; grid-template-rows: 122px 208px 100px 1fr; justify-items: center; align-items: center;
    color: ${token("ink")}; background: ${token("stone")};
    font-family: Cinzel, serif; font-kerning: normal; text-align: center;
    -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
  }
  .mark { padding-left: .3em; font-size: 24px; font-weight: 600; letter-spacing: .3em; text-transform: uppercase; }
  h1 { font-size: 124px; font-weight: 500; line-height: 1; letter-spacing: .04em; word-spacing: -.1em; text-transform: uppercase; white-space: nowrap; }
  /* The full stop and the axis tiles are silver, each cut in a shaded and a lit face.
     A glint (0 to 1) lifts both faces toward the brightest tessera. */
  [data-tile] {
    --glint: 0;
    --lit: color-mix(in srgb, ${token("t4")} calc(var(--glint) * 100%), ${token("silver")});
    --face: color-mix(in srgb, ${token("t4")} calc(var(--glint) * 100%), ${token("silver-lit")});
  }
  .stop { display: inline-block; width: .125em; height: .125em; margin-left: .035em; background: linear-gradient(135deg, var(--face) 50%, var(--lit) 50%); }
  .byline { color: ${token("ink-2")}; font: 400 34px/1 Newsreader, serif; }
  svg { align-self: end; display: block; width: ${PITCH}px; height: ${PITCH * TILES}px; }
  path { fill: var(--lit); fill-opacity: calc(var(--rest) + (1 - var(--rest)) * var(--glint)); }
  path.face { fill: var(--face); }
</style>
<p class="mark">whiteye.in</p>
<h1>${text(name)}<span class="stop" data-tile="0"></span></h1>
<p class="byline">${text(`${job.role} at ${job.company}`)}</p>
<svg viewBox="0 0 8 ${8 * TILES}">${axis}</svg>`

const work = await mkdtemp(join(tmpdir(), "whiteye-card-"))
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
try {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 })
  await page.setContent(card)
  const faces = await page.evaluate(async () => {
    await document.fonts.ready
    return document.fonts.check("500 124px Cinzel") && document.fonts.check("400 34px Newsreader")
  })
  if (!faces) throw new Error("Cinzel or Newsreader did not load.")

  // One loop: a glint starts at the full stop and runs down the axis, a tile at a time.
  // Frame 0 is at rest, so it is also the poster.
  for (let frame = 0; frame < FRAMES; frame++) {
    await page.evaluate(time => {
      for (const tile of document.querySelectorAll("[data-tile]")) {
        const at = .12 + Number(tile.dataset.tile) * .065
        const away = Math.abs(time - at)
        tile.style.setProperty("--glint", Math.exp(-((Math.min(away, 1 - away) / .05) ** 2)).toFixed(3))
      }
    }, frame / FRAMES)
    await page.screenshot({ path: join(work, `${frame}.png`) })
  }

  // Flat colour and few moving pixels: no dithering, and only the changed rectangle is stored per frame.
  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-framerate", String(FPS), "-i", join(work, "%d.png"),
    "-filter_complex", "[0:v]split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none:diff_mode=rectangle",
    "-loop", "0", join(work, "og.gif"),
  ])
  const gif = Bun.file(join(work, "og.gif"))
  if (gif.size > 5_000_000) throw new Error("The rendered GIF exceeds 5 MB.")
  await mkdir(out, { recursive: true })
  await Bun.write(join(out, "og.png"), Bun.file(join(work, "0.png")))
  await Bun.write(join(out, "og.gif"), gif)
  console.log(`Wrote ${join(out, "og.png")} and og.gif: ${WIDTH} × ${HEIGHT}, ${FRAMES} frames, ${gif.size} bytes`)
} finally {
  await browser.close()
  await rm(work, { recursive: true, force: true })
}
