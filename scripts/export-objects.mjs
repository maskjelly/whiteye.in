// Converts the PNGs from build-objects.py into the files the site serves:
//   node scripts/export-objects.mjs <folder of PNGs>
import sharp from "sharp"
import { mkdir, readdir } from "node:fs/promises"

const from = process.argv[2]
await mkdir("public/objects", { recursive: true })
for (const file of (await readdir(from)).filter(name => name.endsWith(".png"))) {
  const name = file.slice(0, -4)
  await sharp(`${from}/${file}`).webp({ quality: 84 }).toFile(`public/objects/${name}.webp`)
  // Small copies serve hover cards and share images, which can't read WebP.
  await sharp(`${from}/${file}`).resize(640).jpeg({ quality: 84 }).toFile(`public/objects/${name}.jpg`)
}
