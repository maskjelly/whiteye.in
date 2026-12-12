#!/usr/bin/env -S bun -i
// bunx playwright@1.66.0 install chromium (or set CHROME_PATH)
// bun run build && bun -i scripts/build-og-animation.mjs
import { chromium } from "playwright-core@1.66.0"
import { execFileSync } from "node:child_process"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

const { name, experience: [job] } = await Bun.file("lib/resume-data.json").json()
const home = Bun.file(".next/server/app/index.html")
if (!await home.exists()) throw new Error("Build the site before exporting the social card.")
const fps = 20
const frames = 4 * fps
const work = await mkdtemp(join(tmpdir(), "whiteye-frames-"))
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
try {
  // Render the prerendered homepage with local fonts and no client scripts or requests.
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.route("**/*", async route => {
    const path = new URL(route.request().url()).pathname
    if (path === "/") return route.fulfill({ contentType:"text/html", body:(await home.text()).replace(/<script\b[^>]*>.*?<\/script>/gs,"") })
    if (path.startsWith("/_next/static/")) return route.fulfill({ path: path.replace("/_next/", ".next/") })
    if (path === "/orbit.webp") return route.fulfill({ path:"public"+path })
    return route.abort()
  })
  await page.goto("https://whiteye.test/")
  await page.addStyleTag({ content: `
    * { animation:none!important; transition:none!important }
    .site-shell { min-height:630px }
    .letterhead, .site-footer, .letter section, .hello > :not(h1) { display:none }
    .site-main { padding:0; max-width:none; width:100% }
    .orbit { width:960px; margin:32px auto 10px }
    .hello { text-align:center }
    .hello h1 { margin:0; font-size:92px }
    .hello > .byline { display:block; font:425 35px/1.45 var(--font-serif) }
    .hello > .domain { display:inline-block; font:550 33px/1 var(--hand); margin-top:26px; color:var(--accent); transform:rotate(-5deg) }
  ` })
  await page.evaluate(async ({ name, job }) => {
    document.documentElement.dataset.theme = "day"
    const hello = document.querySelector(".hello")
    for (const [className, value] of [["byline", name + " · " + job.role + " at " + job.company], ["domain", "whiteye.in"]]) {
      const line = document.createElement("span")
      line.className = className
      line.textContent = value
      hello.append(line)
    }
    const image = new Image()
    image.src = "/orbit.webp"
    await image.decode()
    await document.fonts.ready
  }, { name, job })
  for (let i = 0; i < frames; i++) {
    await page.evaluate(t => {
      const phase = 2 * Math.PI * t
      document.querySelectorAll(".starlight path").forEach((star, index) => {
        const pulse = Math.pow(Math.cos(phase + index * 2), 4)
        star.style.opacity = pulse
        star.style.scale = 0.4 + pulse
      })
    }, i / frames)
    await page.screenshot({ path:join(work,i+".png") })
  }
  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-framerate", String(fps), "-i", join(work, "%d.png"),
    "-filter_complex", "[0:v]split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=5",
    "-loop", "0", join(work, "og.gif"),
  ])
  const gif = Bun.file(join(work, "og.gif"))
  if (gif.size > 5_000_000) throw new Error("The rendered GIF exceeds 5 MB.")
  await Bun.write("public/og.png", Bun.file(join(work, "0.png")))
  await Bun.write("public/og.gif", gif)
  console.log("Exported 1200 × 630 poster and", frames, "frames,", gif.size, "bytes")
} finally {
  await browser.close()
  await rm(work, { recursive: true, force: true })
}
