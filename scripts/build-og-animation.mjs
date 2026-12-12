#!/usr/bin/env -S bun -i
// From the repository root with Bun and ffmpeg installed:
//   bunx playwright@1.66.0 install chromium   (or set CHROME_PATH)
//   bun run build && bun -i scripts/build-og-animation.mjs
import { chromium } from "playwright-core@1.66.0"
import { execFileSync } from "node:child_process"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

const fps = 20
const frames = 12 * fps
const title = Bun.file(".next/server/app/card/title.png.body")
const poster = Bun.file(".next/server/app/opengraph-image.body")
if (!await title.exists() || !await poster.exists()) {
  throw new Error("Build the site first to generate the share image and transparent title.")
}

const build = await Bun.build({ entrypoints: ["lib/river.ts"], target: "browser" })
if (!build.success) throw new AggregateError(build.logs, "Could not bundle river.ts")

const work = await mkdtemp(join(tmpdir(), "whiteye-frames-"))
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
try {
  const page = await browser.newPage()
  await page.evaluate(async ({ source, overlay }) => {
    const { river } = await import(URL.createObjectURL(new Blob([source], { type: "text/javascript" })))
    const landscape = document.createElement("canvas")
    const scene = river(landscape, 480, false, false, .786)
    const label = new Image()
    label.src = overlay
    await label.decode()

    const poster = document.createElement("canvas")
    poster.width = 1200
    poster.height = 630
    const ctx = poster.getContext("2d")
    ctx.imageSmoothingEnabled = false

    // Match the vignette in public/river/share.png. It fades just above the tracks.
    const shade = ctx.createRadialGradient(126, 172, 110, 126, 172, 756)
    shade.addColorStop(0, "#100b26ec")
    shade.addColorStop(.5, "#100b269e")
    shade.addColorStop(1, "#110d2800")
    const fade = ctx.createLinearGradient(0, 328, 0, 375)
    fade.addColorStop(0, "#0000")
    fade.addColorStop(1, "#000")

    window.frame = (phase) => {
      const start = 5.45
      scene.draw(start + 2.2 * Math.sin(phase * 2 * Math.PI), start + phase * scene.trainPeriod)
      ctx.drawImage(landscape, 0, 0, 1200, 675)
      ctx.fillStyle = shade
      ctx.fillRect(0, 0, 1200, 375)
      ctx.globalCompositeOperation = "destination-out"
      ctx.fillStyle = fade
      ctx.fillRect(0, 328, 1200, 47)
      ctx.globalCompositeOperation = "destination-over"
      ctx.drawImage(landscape, 0, 0, 1200, 675)
      ctx.globalCompositeOperation = "source-over"
      ctx.drawImage(label, 0, 0)
      return poster.toDataURL().split(",")[1]
    }
  }, {
    source: await build.outputs[0].text(),
    overlay: "data:image/png;base64," + Buffer.from(await title.arrayBuffer()).toString("base64"),
  })
  for (let i = 0; i < frames; i++) {
    const data = await page.evaluate(phase => window.frame(phase), i / frames)
    await Bun.write(join(work, i + ".png"), Buffer.from(data, "base64"))
  }

  // Ordered dithering softens the moon's gradient without shimmering between frames.
  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-framerate", String(fps), "-i", join(work, "%d.png"),
    "-filter_complex", "[0:v]split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=5",
    "-loop", "0", join(work, "og.gif"),
  ])
  const gif = Bun.file(join(work, "og.gif"))
  if (gif.size > 5_000_000) throw new Error("The rendered GIF exceeds 5 MB.")
  await Bun.write("public/og.png", poster)
  await Bun.write("public/og.gif", gif)
  console.log("public/og.png", poster.size, "bytes and public/og.gif", frames, "frames,", gif.size, "bytes")
} finally {
  await browser.close()
  await rm(work, { recursive: true, force: true })
}
