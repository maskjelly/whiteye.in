#!/usr/bin/env -S bun -i
// Records the share poster and animation: a planet crosses the star from the homepage.
// bun -i scripts/build-og-animation.mjs
import { chromium } from "playwright-core@1.66.0"
import { execFileSync } from "node:child_process"
import { readFile, copyFile, mkdtemp, rm, stat } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

const data = async (path, type) => `data:${type};base64,${await readFile(new URL(path, import.meta.url), "base64")}`
const profile = JSON.parse(await readFile(new URL("../lib/resume-data.json", import.meta.url)))
const job = profile.experience[0]
const fps = 20
const frames = 6 * fps
const work = await mkdtemp(join(tmpdir(), "whiteye-frames-"))
const browser = await chromium.launch({ channel: "chrome", executablePath: process.env.CHROME_PATH })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.setContent(`<style>
    @font-face { font-family: Hanken; font-weight: 300 700; src: url(${await data("../app/(site)/fonts/hanken-grotesk.woff2", "font/woff2")}); }
    body { margin: 0; height: 630px; overflow: hidden; background: #0c0e10; font: 500 58px/1.25 Hanken; letter-spacing: -.02em; color: #fff; }
    #star { position: absolute; left: 500px; top: -120px; width: 700px; height: 875px; background: url(${await data("star-plate.jpg", "image/jpeg")}) 0 0 / 100%; mask: linear-gradient(90deg, transparent, #000 12%); }
    #planet { position: absolute; width: 32px; height: 32px; border-radius: 50%; background: radial-gradient(circle at 60% 65%, #1b1f24, #0d0f11 70%); }
    p { position: absolute; left: 64px; bottom: 54px; margin: 0; }
    span { display: block; color: #9aa5b1; font-size: 34px; font-weight: 400; letter-spacing: -.01em; }
  </style><div id="star"><div id="planet"></div></div><p>${profile.name}<span>${job.role}, ${job.company}</span></p>`)
  await page.evaluate(() => document.fonts.ready)
  // The planet is dark on dark at both ends of its path, so the loop has no visible jump.
  for (let i = 0; i < frames; i++) {
    await page.evaluate(t => {
      document.querySelector("#planet").style.transform = `translate(${40 + 700 * t}px, ${205 + 260 * t}px)`
    }, i / frames)
    await page.screenshot({ path: join(work, `${i}.png`) })
  }
  const gif = join(work, "og.gif")
  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-framerate", String(fps), "-i", join(work, "%d.png"),
    "-filter_complex", "[0:v]split[a][b];[a]palettegen=max_colors=64[p];[b][p]paletteuse=dither=none:diff_mode=rectangle",
    "-loop", "0", gif,
  ])
  const { size } = await stat(gif)
  if (size > 5_000_000) throw new Error(`The rendered GIF is ${size} bytes, over the 5 MB limit.`)
  await copyFile(join(work, `${Math.round(frames * .24)}.png`), "public/og.png")
  await copyFile(gif, "public/og.gif")
  console.log("Exported 1200 × 630 poster and", frames, "frames,", size, "bytes")
} finally {
  await browser.close()
  await rm(work, { recursive: true, force: true })
}
