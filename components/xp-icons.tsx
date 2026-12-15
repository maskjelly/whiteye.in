import type { ReactNode } from "react"
import { SiGithub } from "react-icons/si"
import { Whiteye } from "./pixels"

// Shared 24-pixel sprites for the desk and the desktop.
const sprites: Record<string, ReactNode> = {
  trophy: <>
    <path fill="#db8641" fillRule="evenodd" d="M1 4h22v6h-2v2h-3v2h-3v2h-1v2h4v4H6v-4h4v-2H9v-2H6v-2H3v-2H1zM3 6v3h2v1h2V6zm14 0v4h2V9h2V6z"/>
    <path fill="#ffce57" d="M5 2h14v3h-1v6h-2v2h-2v1h-1v4h3v1H8v-1h3v-4H9v-1H7v-2H6V5H5z"/>
    <path fill="#fff3ae" d="M5 2h14v1H5zm2 3h2v5H7zm2 5h2v2H9zM1 4h4v1H1zm18 0h4v1h-4z"/>
    <path fill="#995451" d="M5 19h14v3H5z"/>
    <path fill="#ffe494" d="M9 19h6v2H9z"/>
  </>,
  computer: <>
    <path fill="#8a6688" d="M2 2h18v1h2v13h-2v1h2v4h-1v1H2v-1H1v-4h2v-1H2z"/>
    <path fill="#edc1a1" d="M2 2h18v13H2zm0 15h19v3H2z"/>
    <path fill="#fff2d7" d="M2 2h18v1H3v12H2zm0 15h19v1H2z"/>
    <path fill="#4d335c" d="M4 4h14v9H4zm10 14h5v1h-5z"/>
    <path fill="#211c43" d="M5 5h12v7H5z"/>
    <path fill="#93f6c5" d="M7 6h1v1h1v1h1v1H9v1H8v1H7V9h1V8H7zm4 4h4v1h-4zM4 18h2v1H4z"/>
  </>,
  folder: <>
    <path fill="#a45744" d="M1 4h9v1h2v1h10v14H1z"/>
    <path fill="#ffb44d" d="M1 4h9v1h2v2h9v12H1z"/>
    <path fill="#ffe8a2" d="M1 4h9v1H2v12H1z"/>
    <path fill="#fff4dd" d="M4 8h16v8H4z"/>
    <path fill="#d27b43" d="M3 10h21v4h-1v4h-1v2H1v-3h1v-4h1z"/>
    <path fill="#ffcc67" d="M3 10h20v3h-1v4h-1v2H2v-4h1z"/>
    <path fill="#fff3ac" d="M3 10h20v1H4v4H3z"/>
  </>,
  notepad: <>
    <path fill="#66578d" d="M4 3h16v18H4z"/>
    <path fill="#af9de8" d="M3 3h16v17H3z"/>
    <path fill="#fff3d5" d="M4 4h14v14H4z"/>
    <path fill="#968bb5" d="M6 1h2v5H6zm4 0h2v5h-2zm4 0h2v5h-2zM6 8h9v1H6zm0 3h8v1H6zm0 3h5v1H6z"/>
    <path fill="#eba451" d="M20 8h2v5h-2v3h-2v3h-2v2h-3v-4h2v-3h2v-3h2V8z"/>
    <path fill="#ff8b95" d="M20 7h3v3h-3z"/>
  </>,
  mail: <>
    <path fill="#a15766" d="M1 5h22v15H1z"/>
    <path fill="#ffd5ad" d="M1 5h21v14H1z"/>
    <path fill="#fff7d4" d="M1 5h21v1H2v12H1z"/>
    <path fill="#da8c72" d="M1 6h2v2h3v2h3v2h5v-2h3V8h3V6h2v3h-2v2h-3v2h-2v2H8v-2H6v-2H3V9H1z"/>
    <path fill="#ec6579" d="M9 11h2v1h1v-1h2v3h-1v1h-1v1h-1v-1h-1v-1H9z"/>
  </>,
  documents: <>
    <path fill="#8982bc" d="M4 2h12v2h2v2h2v16H4z"/>
    <path fill="#ffefc7" d="M4 2h11v5h4v14H4z"/>
    <path fill="#fffdf0" d="M4 2h11v1H5v17H4z"/>
    <path fill="#9681a6" d="M7 8h6v2H7zm0 4h10v1H7zm0 3h10v1H7zm0 3h6v1H7z"/>
  </>,
  ie: <>
    <path fill="#4c579c" d="M7 2h10v2h3v3h2v10h-2v3h-3v2H7v-2H4v-3H2V7h2V4h3z"/>
    <path fill="#58b0dd" d="M7 2h9v2h3v3h2v8h-2v3h-3v2H7v-2H5v-3H3V7h2V4h2z"/>
    <path fill="#8de0ad" d="M7 3h7v3h-3v2H8v3H5v-1H3V7h2V5h2zm9 6h5v6h-2v3h-3v-4h-2v-3h2zM6 12h3v2h4v3h-3v3H8v-4H6z"/>
    <path fill="#fff2b8" d="M7 4h3v1H7v2H5V5h2z"/>
  </>,
  work: <>
    <path fill="#a9594b" d="M8 3h8v4h6v13H2V7h6zm2 2v2h4V5z" fillRule="evenodd"/>
    <path fill="#de8352" d="M2 8h19v4H2zm1 6h17v5H3z"/>
    <path fill="#ffbc76" d="M2 7h20v1H3v4H2z"/>
    <path fill="#ffe493" d="M10 12h4v3h-4z"/>
  </>,
  solitaire: <>
    <path fill="#877cbd" d="M2 2h14v18H2z"/>
    <path fill="#c1a7ff" d="M3 3h12v16H3z"/>
    <path fill="#ffe8d0" d="M8 5h14v17H8z"/>
    <path fill="#fffdf3" d="M8 5h14v1H9v15H8z"/>
    <path fill="#e25564" d="M11 10h3v1h1v-1h3v1h1v3h-2v2h-2v2h-1v-2h-2v-2h-2v-3h1z"/>
  </>,
  minesweeper: <>
    <path fill="#b5a9e9" d="M10 1h3v4h3V3h3v3h-2v2h2v2h4v3h-4v3h2v3h-3v-2h-2v2h-3v4h-3v-4H7v-2H5v2H2v-3h2v-3H1v-3h3V7H2V4h3v2h2V4h3z"/>
    <path fill="#433659" d="M8 5h7v2h3v9h-3v2H8v-2H5V8h3z"/>
    <path fill="#fff4e8" d="M8 8h3v3H8z"/>
  </>,
  recycle: <>
    <path fill="#a5beda" d="M3 5h18v4h-1v6h-1v6H5v-6H4V9H3z"/>
    <path fill="#e2f9ff" d="M5 6h13v6h-1v8H7v-7H6V9H5z"/>
    <path fill="#77ab94" d="M10 9h4v2h2v3h-3v-3h-2v2H9v2h4v2H8v-2H7v-3h2v-1h1z"/>
    <path fill="#75628d" d="M4 5h16v2H4z"/>
  </>,
  search: <>
    <path fill="#90779a" d="M5 2h9v2h2v2h2v8h-2v2h-2v2H5v-2H3v-2H1V6h2V4h2z"/>
    <path fill="#94e4fa" d="M6 4h7v2h2v8h-2v2H6v-2H4V6h2z"/>
    <path fill="#e8ffff" d="M7 6h4v2H7v3H5V8h2z"/>
    <path fill="#e79155" d="M15 14h3v2h2v2h2v4h-4v-2h-2v-2h-2v-3h1z"/>
  </>,
  back: <>
    <path fill="#61866a" d="M9 2h5v6h9v9h-9v6H9v-3H6v-3H3v-3H1v-4h2V7h3V4h3z"/>
    <path fill="#92d58a" d="M10 3h2v7h10v5H12v6h-2v-3H7v-3H4v-5h3V7h3z"/>
  </>,
  up: <>
    <path fill="#ca8132" d="M2 8h8v2h12v11H2z"/>
    <path fill="#ffcd68" d="M2 11h19v9H2z"/>
    <path fill="#4d835b" d="M12 2h3v3h3v3h3v3h-5v6h-5v-6H6V8h3V5h3z"/>
  </>,
  sound: <>
    <path fill="#ffdeb2" d="M2 8h4V6h3V4h3v16H9v-2H6v-2H2z"/>
    <path fill="#e8d7ff" d="M15 8h2v8h-2zm3-4h2v3h2v10h-2v3h-2v-4h2V8h-2z"/>
  </>,
  network: <>
    <path fill="#c5c6fb" d="M9 2h14v11H9zM1 9h15v12H1z"/>
    <path fill="#4d4b91" d="M11 4h10v6H11zM3 11h11v7H3z"/>
    <path fill="#81e3ef" d="M12 5h8v4h-8zM4 12h9v5H4z"/>
  </>,
  help: <>
    <path fill="#6c75be" d="M7 2h10v2h3v3h2v10h-2v3h-3v2H7v-2H4v-3H2V7h2V4h3z"/>
    <path fill="#fff0d4" d="M8 5h8v2h2v4h-2v2h-3v2h-3v-4h4V8H9v2H6V7h2zm2 12h3v3h-3z"/>
  </>,
  settings: <>
    <path fill="#9f81bc" d="M2 3h20v18H2z"/>
    <path fill="#f7e8ff" d="M4 5h16v14H4z"/>
    <path fill="#8670a8" d="M5 7h14v2H5zm0 4h14v2H5zm0 4h14v2H5z"/>
    <path fill="#e39664" d="M7 6h3v4H7zm7 4h3v4h-3zm-5 4h3v4H9z"/>
  </>,
  power: <>
    <path fill="#cf5564" d="M3 2h18v2h2v16h-2v2H3v-2H1V4h2z"/>
    <path fill="#fff3d5" d="M11 5h2v7h-2zM7 8h2v2H7v5h2v2h6v-2h2v-5h-2V8h2v2h2v5h-2v2h-2v2H9v-2H7v-2H5v-5h2z"/>
  </>,
}

export function XpIcon({ name, size = 32, className = "" }: {
  name: string
  size?: number
  className?: string
}) {
  const props = { className: `xp-icon ${className}`, width: size, height: size, "aria-hidden": true }
  if (name === "github") return <SiGithub {...props} size={size} color="#eee3ff" style={{background:"#35294a",borderRadius:"50%"}} />
  if (name === "user") return <span className={props.className} style={{width:size, color:"#c59cf8"}}><Whiteye /></span>
  return (
    <svg {...props} viewBox="0 0 24 24" shapeRendering="crispEdges">
      {sprites[name] ?? sprites.documents}
    </svg>
  )
}

export function WindowsFlag() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" className="windows-flag">
      <path fill="#ff867b" d="M3 3h4V2h5v9H7v1H2V7h1z"/>
      <path fill="#a2ec8a" d="M14 3h4v1h5v4h-1v4h-5v-1h-4V7h1z"/>
      <path fill="#87ccff" d="M2 14h5v-1h4v4h-1v5H6v1H1v-5h1z"/>
      <path fill="#ffda71" d="M13 13h4v1h5v4h-1v5h-5v-1h-4v-5h1z"/>
    </svg>
  )
}
