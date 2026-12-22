#!/usr/bin/env -S bun -i
// Screenshots the public websites shown in link previews. Needs Chrome.
//   bun -i scripts/capture-sites.mjs [names...]
import { chromium } from "playwright-core@1.66.0"
import sharp from "sharp"
import { mkdir } from "node:fs/promises"

const sites = {
  linkme: "https://link.me",
  referrush: "https://referrush.com",
  extraordinary: "https://extraordinary.com",
  atuin: "https://atuin.sh",
  "ast-grep": "https://ast-grep.github.io",
  "git-cliff": "https://git-cliff.org",
  "podman-desktop": "https://podman-desktop.io",
  webtui: "https://webtui.ironclad.sh",
  iamb: "https://iamb.chat",
  // These two have no working website, so they use their repositories.
  nimbus: "https://github.com/nimbusdotstorage/Nimbus",
  dial9: "https://github.com/dial9-rs/dial9",
}
const only = process.argv.slice(2)
await mkdir("public/sites", { recursive: true })
const browser = await chromium.launch({ channel: "chrome" })
for (const [name, url] of Object.entries(sites)) {
  if (only.length && !only.includes(name)) continue
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" })
  await page.goto(url, { waitUntil: "load" })
  await page.waitForTimeout(5000)
  const image = sharp(await page.screenshot())
  await image.clone().webp({ quality: 82 }).toFile(`public/sites/${name}.webp`)
  await image.clone().resize(640).jpeg({ quality: 84 }).toFile(`public/sites/${name}.jpg`)
  await page.close()
}
await browser.close()
