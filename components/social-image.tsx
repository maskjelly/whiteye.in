import { ImageResponse } from "next/og"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { currentJob } from "@/lib/profile"
import profile from "@/lib/resume-data.json"

export async function socialImage({
  title = profile.name,
  label = "whiteye.in",
  subtitle = "",
}: {
  title?: string
  label?: string
  subtitle?: string
} = {}) {
  const geist = await readFile(join(process.cwd(), "app/(site)/fonts/geist-500.ttf"))
  const detail = title === profile.name ? `${currentJob.role} at ${currentJob.company}` : subtitle
  return new ImageResponse(
    <div style={{
      display: "flex", width: "100%", height: "100%", flexDirection: "column",
      background: "#14171a", color: "#e1e5e9", fontFamily: "Geist", fontWeight: 500,
      padding: "66px 76px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 33, letterSpacing: "-0.04em" }}>
        <svg width="50" height="35" viewBox="0 0 46 32">
          <path d="M2 16C10 -2 32 -5 44 16C36 35 13 37 2 16Z" fill="#e1e5e9"/>
          <circle cx="23" cy="16" r="10.5" fill="#14171a"/>
          <circle cx="23" cy="16" r="6.7" fill="#aab4be"/>
          <circle cx="25.7" cy="13.3" r="2" fill="#e8edf1"/>
        </svg>
        {label}
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", marginBottom: "auto" }}>
        <div style={{
          display: "flex", fontSize: title.length > 45 ? 74 : title.length > 26 ? 86 : 105,
          lineHeight: 1.06, marginLeft: -4, letterSpacing: "-0.055em",
        }}>{title}</div>
        {detail && <div style={{ display: "flex", fontSize: 39, marginTop: 26, color: "#a3aab2", letterSpacing: "-0.025em" }}>{detail}</div>}
      </div>
      <div style={{ width: 108, height: 8, background: "#aab4be" }} />
    </div>,
    { width: 1200, height: 630, fonts: [{ name: "Geist", data: geist, weight: 500 }] }
  )
}
