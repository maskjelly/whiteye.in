import { ImageResponse } from "next/og"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { currentJob } from "@/lib/profile"
import profile from "@/lib/resume-data.json"

export async function socialImage({
  title = profile.name,
  label = "whiteye.in",
  subtitle = "",
  image,
}: {
  title?: string
  label?: string
  subtitle?: string
  /** A preview image from lib/objects.ts, shown on the right. */
  image?: string
} = {}) {
  const sans = await readFile(join(process.cwd(), "app/(site)/fonts/hanken-grotesk-500.ttf"))
  const site = image?.startsWith("/sites/")
  const picture = image && await readFile(join(process.cwd(), "public", `${image}.jpg`), "base64")
  const detail = title === profile.name ? `${currentJob.role} at ${currentJob.company}` : subtitle
  return new ImageResponse(
    <div style={{
      display: "flex", width: "100%", height: "100%", flexDirection: "column",
      background: "#0c0e10", color: "#edf1f5", fontFamily: "Hanken Grotesk", fontWeight: 500,
      padding: "66px 76px",
    }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {picture && <img src={`data:image/jpeg;base64,${picture}`} alt="" width={site ? 640 : 600} height={site ? 400 : 750} style={site
        ? { position: "absolute", right: -70, top: 115, border: "1px solid #323a44", borderRadius: 8 }
        : { position: "absolute", right: -30, top: -60 }} />}
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 33, letterSpacing: "-0.04em" }}>
        <svg width="40" height="40" viewBox="5 6 54 52" fill="#edf1f5">
          <path d="M24.5 9H39.5L45.1 22.6 36 24.8 27 31.8 14 34.8Z"/>
          <path d="M12.1 39.3 27 36.2 36 29.2 46.7 26.5 58.5 55H44.5L32 43 19.5 55H5.5Z"/>
        </svg>
        {label}
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", maxWidth: image ? 540 : 1048 }}>
        <div style={{
          display: "flex", fontSize: image ? (title.length > 9 ? 64 : 92) : title.length > 45 ? 68 : title.length > 26 ? 80 : 100,
          lineHeight: 1.06, marginLeft: -4, letterSpacing: "-0.055em",
        }}>{title}</div>
        {detail && <div style={{ display: "flex", fontSize: 39, marginTop: 26, color: "#9aa5b1", letterSpacing: "-0.025em" }}>{detail}</div>}
      </div>
    </div>,
    { width: 1200, height: 630, fonts: [{ name: "Hanken Grotesk", data: sans, weight: 500 }] }
  )
}
