import { ImageResponse } from "next/og"
import { Whiteye } from "./pixels"

export function socialImage({
  title,
  subtitle,
  path = "whiteye.in",
  meta,
}: {
  title: string
  subtitle: string
  path?: string
  meta?: string
}) {
  const titleSize = title.length > 60 ? 56 : title.length > 40 ? 66 : 80
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#0e0d14",
          color: "#f7f6fb",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: "#c3a4ff",
            fontSize: 22,
            letterSpacing: 1,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Whiteye />
            <span style={{ color: "#f7f6fb", fontWeight: 600 }}>whiteye</span>
          </div>
          <span>{meta ?? "WRITING"}</span>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: titleSize,
            fontWeight: 700,
            letterSpacing: -3,
            lineHeight: 1.1,
            marginTop: 56,
            maxWidth: 1000,
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            color: "#c0bdce",
            fontSize: subtitle.length > 190 ? 24 : 28,
            lineHeight: 1.45,
            marginTop: 28,
            maxWidth: 940,
          }}
        >
          {subtitle}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "auto",
            color: "#b4acc6",
            fontSize: 22,
          }}
        >
          <span>{path}</span>
          <span>Aaryan Singh</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
