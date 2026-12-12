#!/usr/bin/env -S bun -i
// bunx playwright@1.66.0 install chromium (or set CHROME_PATH)
// bun run build && bun -i scripts/build-og-animation.mjs
import { chromium } from "playwright-core@1.66.0"
import { execFileSync } from "node:child_process"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

const home = Bun.file(".next/server/app/index.html")
if (!await home.exists()) throw new Error("Build the site before exporting the shortcut pad.")
const fps = 20
const frames = 6 * fps
const work = await mkdtemp(join(tmpdir(), "whiteye-frames-"))
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
try {
  // Render the prerendered homepage with local fonts and no client scripts or requests.
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.route("**/*", async route => {
    const path = new URL(route.request().url()).pathname
    if (path === "/") return route.fulfill({ contentType:"text/html", body:(await home.text()).replace(/<script\b[^>]*>.*?<\/script>/gs,"") })
    if (path.startsWith("/_next/static/")) return route.fulfill({ path: path.replace("/_next/", ".next/") })
    if (path === "/fibres.svg") return route.fulfill({ path:"public"+path })
    return route.abort()
  })
  await page.goto("https://whiteye.test/")
  await page.addStyleTag({ content: `
    * { animation:none!important; transition:none!important }
    .studio-header, .profile-links, .personal-intro, .work-shelf, .record-layout, .site-footer, .bio .lead, .role svg {display:none}
    .site-shell:has(.studio-header) { --frame:1050px }
    .studio-intro {height:630px;padding:0;gap:18px;grid-template-columns:554px 1fr}
    .studio-intro .instrument {width:440px}
    .studio-brand {font-size:35px;gap:12px;margin-bottom:36px}
    .studio-brand svg {width:49px}
    .bio h1 {font-size:89px}
    .bio .role {font-size:34px}
    .key-face {transform:translateY(calc(var(--down,0) * 1.8cqw))}
    .key-sides {transform:translateY(calc(var(--down,0) * .65cqw))}
  ` })
  await page.evaluate(async () => {
    document.documentElement.dataset.theme = "day"
    const brand = document.querySelector(".studio-brand")
    brand.append(".in")
    document.querySelector(".bio").prepend(brand)
    await document.fonts.ready
  })
  for (let i = 0; i < frames; i++) {
    await page.evaluate(({ i, fps }) => {
      const tick = i % fps
      const key = Math.floor(i / fps)
      const down = Math.max(0, Math.min(1, (tick-3)/2, (10-tick)/2))
      const keys = document.querySelectorAll(".switch")
      keys.forEach((el,j) => el.style.setProperty("--down", j === key ? down : 0))
      const label = document.querySelector(".pad-display span")
      const suffix = document.querySelector(".pad-display small")
      label.textContent = tick >= 4 && tick <= 16 ? keys[key].title : "10:24:0" + key
      suffix.textContent = tick >= 4 && tick <= 16 ? "" : "IST"
      label.style.fontSize = suffix.textContent ? "" : "4.1cqw"
      document.querySelectorAll(".meter b").forEach((el,n) => {
        el.style.transform = "scaleY(" + (2.5+1.7*Math.sin(n*2.7+i*Math.PI/10)) + ")"
      })
    }, { i, fps })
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
