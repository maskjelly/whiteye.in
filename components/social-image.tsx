import { ImageResponse } from "next/og"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { currentJob } from "@/lib/profile"
import profile from "@/lib/resume-data.json"
import { Whiteye } from "./pixels"

const root = process.cwd()
const font = (file: string) => readFile(join(root, "app/(site)/fonts", file))

// The player animates the transparent type over the same pixels as the still.
export async function socialImage({
  title = profile.name,
  label = "whiteye.in",
  subtitle = "",
  transparent = false,
}: {
  title?: string
  label?: string
  subtitle?: string
  transparent?: boolean
} = {}) {
  const [pixel, geist, scene] = await Promise.all([
    font("pixelify-sans-700.ttf"),
    font("geist-500.ttf"),
    transparent ? null : readFile(join(root, "public/river/share.png")),
  ])
  const identity = title === profile.name
  const size = identity ? 117 : title.length > 46 ? 60 : title.length > 34 ? 67 : title.length > 24 ? 75 : 88
  return new ImageResponse(
    <div style={{
      display: "flex", width: "100%", height: "100%", flexDirection: "column",
      ...(scene && { backgroundImage: `url(data:image/png;base64,${scene.toString("base64")})` }),
      backgroundSize: "1200px 630px", color: "#fff2d5", fontFamily: "Geist", fontWeight: 500,
      padding: "55px 0 0 70px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, color: "#ebdeff" }}>
        <Whiteye size={46} />
        {label}
      </div>
      <div style={{
        display: "flex", fontFamily: "Pixel", fontWeight: 700, fontSize: size, lineHeight: 1.02,
        width: title.length > 20 && title.length < 29 ? 620 : 755,
        marginLeft: -4, marginTop: identity ? 38 : 23, letterSpacing: "-0.037em",
        textShadow: "0 6px #944959, 5px 10px #1a102c",
      }}>
        {title}
      </div>
      {identity ? (
        <div style={{ display: "flex", fontSize: 41, marginTop: 20, color: "#fff3ee", letterSpacing: "-0.025em" }}>
          {currentJob.role} at&nbsp;<span style={{ color: "#ffdb81" }}>{currentJob.company}</span>
        </div>
      ) : subtitle ? (
        <div style={{ display: "flex", fontSize: 34, marginTop: 21, color: "#ffdb81" }}>{subtitle}</div>
      ) : null}
    </div>,
    {
      width: 1200, height: 630,
      fonts: [
        { name: "Pixel", data: pixel, weight: 700, style: "normal" },
        { name: "Geist", data: geist, weight: 500, style: "normal" },
      ],
    }
  )
}
