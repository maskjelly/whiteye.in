import localFont from "next/font/local"

export const sans = localFont({
  src: [
    { path: "./fonts/hanken-grotesk.woff2", weight: "300 700", style: "normal" },
    { path: "./fonts/hanken-grotesk-italic.woff2", weight: "400 600", style: "italic" },
  ],
  variable: "--sans",
  fallback: ["system-ui", "sans-serif"],
})
