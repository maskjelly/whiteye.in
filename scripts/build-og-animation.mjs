#!/usr/bin/env -S bun -i
// Records the share poster and animation from the homepage iris.
// bun run build && bun run start, then: bun -i scripts/build-og-animation.mjs http://localhost:3000
import { chromium } from "playwright-core@1.66.0"
import { execFileSync } from "node:child_process"
import { copyFile, mkdtemp, rm, stat } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

const origin = process.argv[2] ?? "http://localhost:3000"
const fps = 8
const frames = 4 * fps
const work = await mkdtemp(join(tmpdir(), "whiteye-frames-"))
const browser = await chromium.launch({ channel: "chrome", executablePath: process.env.CHROME_PATH })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.clock.install()
  await page.goto(origin)
  await page.addStyleTag({ content: `
    .letterhead, .site-footer, .home > section, .contact-row { display: none !important; }
    .site-shell { min-height: 630px; }
    .site-main, .home { margin: 0 !important; padding: 0 !important; width: 100%; }
    .opening { height: 630px; min-height: 0; padding: 44px 60px 0; }
    .opening > .iris { inset: 0; width: 1200px; height: 630px; mask-image: none; }
    .home h1 { font-size: 182px; white-space: nowrap; }
    .opening .sub { margin-top: 30px; max-width: none; font-size: 28px; line-height: 36px; width: 300px; }
  ` })
  await page.evaluate(() => {
    const line = document.querySelector(".opening .sub")
    line.textContent = line.textContent.split(".")[0]
    return document.fonts.ready
  })
  const look = turn => page.evaluate(([x, y]) => dispatchEvent(new PointerEvent("pointermove", { pointerType: "mouse", clientX: x, clientY: y })),
    [600 + Math.cos(turn) * 620, 630 + Math.sin(turn) * 620])
  // The first lap lets the opening finish and the gaze settle, so the second lap loops.
  for (let i = 0; i < frames * 2; i++) {
    await look(i / frames * Math.PI * 2)
    await page.clock.runFor(Math.round(1000 / fps))
    if (i >= frames) await page.screenshot({ path: join(work, `${i - frames}.png`) })
  }
  const gif = join(work, "og.gif")
  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-framerate", String(fps), "-i", join(work, "%d.png"),
    "-filter_complex", "[0:v]split[a][b];[a]palettegen=max_colors=32[p];[b][p]paletteuse=dither=none:diff_mode=rectangle",
    "-loop", "0", gif,
  ])
  const { size } = await stat(gif)
  if (size > 5_000_000) throw new Error(`The rendered GIF is ${size} bytes, over the 5 MB limit.`)
  await copyFile(join(work, "0.png"), "public/og.png")
  await copyFile(gif, "public/og.gif")
  console.log("Exported 1200 × 630 poster and", frames, "frames,", size, "bytes")
} finally {
  await browser.close()
  await rm(work, { recursive: true, force: true })
}
