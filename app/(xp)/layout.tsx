import localFont from "next/font/local"
import "../xp.css"
import "../games.css"
import "../browser.css"
import "./valley.css"
import { XpDesktop } from "@/components/xp-desktop"
import { posts } from "@/lib/posts"

const pixel = localFont({ src: "../(site)/fonts/pixelify-sans.woff2", weight: "400 700", variable: "--pixel" })

export default function XpLayout({ children }: { children: React.ReactNode }) {
  return <div className={pixel.variable}><XpDesktop posts={posts}>{children}</XpDesktop></div>
}
