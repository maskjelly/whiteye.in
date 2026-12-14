import { ImageResponse } from "next/og";

export const alt =
  "rushort service analytics: live traffic, response counters and host metrics";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background: "#14171a",
        color: "#e1e5e9",
        padding: "64px 72px",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontSize: 28,
          fontWeight: 700,
        }}
      >
        <div
          style={{
            display: "flex",
            background: "#e1e5e9",
            color: "#14171a",
            width: 42,
            height: 42,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 0,
          }}
        >
          r
        </div>
        rushort
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 62,
          color: "#a3aab2",
          fontSize: 15,
          letterSpacing: 4,
        }}
      >
        SERVICE ANALYTICS
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 76,
          fontWeight: 700,
          letterSpacing: -3,
          marginTop: 12,
        }}
      >
        A Rust URL shortener, measured live.
      </div>
      <div
        style={{
          display: "flex",
          color: "#a3aab2",
          fontSize: 24,
          marginTop: 12,
        }}
      >
        Traffic, response counters and host metrics.
      </div>
      <div style={{ display: "flex", gap: 18, marginTop: 44 }}>
        {["Traffic & throughput", "Reliability & errors", "Host resources"].map(
          (label) => (
            <div
              key={label}
              style={{
                display: "flex",
                background: "#1a1e22",
                border: "1px solid #2a2f35",
                padding: "20px 26px",
                borderRadius: 0,
                fontSize: 18,
              }}
            >
              {label}
            </div>
          ),
        )}
      </div>
      <div
        style={{
          display: "flex",
          marginTop: "auto",
          justifyContent: "space-between",
          fontSize: 16,
          color: "#a3aab2",
        }}
      >
        <span>whiteye.in/telemetry</span>
        <span>Rust · raw HTTP/1.1 · live demo</span>
      </div>
    </div>,
    size,
  );
}
