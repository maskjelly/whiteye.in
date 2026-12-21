import localFont from "next/font/local"

export const mona = localFont({
  src: [
    { path: "./fonts/mona-sans.woff2", weight: "300 700", style: "normal" },
    { path: "./fonts/mona-sans-italic.woff2", weight: "400 600", style: "italic" },
  ],
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
  variable: "--sans",
  fallback: ["system-ui", "sans-serif"],
})
