import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import "./globals.css"
import { Arrival } from "@/components/arrival"
import { Analytics } from "@/components/analytics"

// Self-hosted subsets, built by scripts/build-fonts.py; licences sit beside the files in app/fonts.
const serif = localFont({
  src: [
    { path: "./fonts/LibertinusSerif-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/LibertinusSerif-Italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/LibertinusSerif-Semibold.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-libertinus",
  display: "swap",
  fallback: ["Iowan Old Style", "Palatino Linotype", "Palatino", "Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
})
// The display cut is drawn for large sizes; it sets page titles only.
const display = localFont({
  src: "./fonts/LibertinusSerifDisplay-Regular.woff2",
  weight: "400",
  variable: "--font-libertinus-display",
  display: "swap",
  fallback: ["Iowan Old Style", "Palatino Linotype", "Palatino", "Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
})
const mono = localFont({
  src: "./fonts/Inconsolata.woff2",
  weight: "400 700",
  variable: "--font-inconsolata",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
  adjustFontFallback: false,
})
// Greek letters and the few sub- and superscripts Inconsolata lacks, scaled to its half-em advance.
const monoSymbols = localFont({
  src: "./fonts/NotoSansMono-Symbols.woff2",
  weight: "400",
  variable: "--font-mono-symbols",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "size-adjust", value: "83.33%" },
    { prop: "unicode-range", value: "U+0391-03A9, U+03B1-03C9, U+1D62, U+2071, U+207A, U+207C-207E, U+208A-208E, U+2090-209C, U+2227-222A, U+2261, U+2296-2297, U+2C7C" },
  ],
})

const description =
  "Aaryan Singh is a software engineer from Assam, India, working remotely. He is the founding engineer at LinkMe, the creator platform for consumers and businesses, and was previously founding engineer at ReferRush and an early engineer at Extraordinary. Part-time maintainer of Atuin, Podman Desktop and WebTUI. Reproducible benchmarks and essays on systems."

export const metadata: Metadata = {
  metadataBase: new URL("https://whiteye.in"),
  title: {
    default: "Aaryan Singh",
    template: "%s · Aaryan Singh",
  },
  description,
  applicationName: "whiteye.in",
  authors: [{ name: "Aaryan Singh", url: "https://whiteye.in" }],
  creator: "Aaryan Singh",
  publisher: "Aaryan Singh",
  keywords: [
    "Aaryan Singh",
    "software engineer",
    "founding engineer",
    "Rust",
    "AI agents",
    "consumer products",
    "high-scale consumer apps",
    "LinkMe",
    "instantKV",
    "rushort",
    "open source",
    "systems engineering",
    "whiteye",
    "remote software engineer India",
    "Rust engineer India",
    "Indian software engineer",
    "young founding engineer",
    "early-career engineer",
    "University of Waterloo dropout",
    "self-taught systems engineer",
    "consumer product engineer",
    "open-source contributor India",
    "maskjelly",
  ],
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Aaryan Singh",
    description,
    url: "https://whiteye.in",
    siteName: "Aaryan Singh",
    locale: "en_US",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
    "max-video-preview": -1,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
  twitter: {
    title: "Aaryan Singh",
    description,
    card: "summary_large_image",
    creator: "@aaryantwt",
    site: "@aaryantwt",
  },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#131313" },
  ],
}

// Applies the stored theme and colour palette before first paint so there is no flash.
const themeScript =
  "(function(){var d=document.documentElement,t=null;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='dark'&&t!=='light'){t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.setAttribute('data-theme',t);document.addEventListener('DOMContentLoaded',function(){var m=document.querySelectorAll('meta[name=theme-color]');for(var i=0;i<m.length;i++)m[i].setAttribute('content',t==='dark'?'#131313':'#ffffff')})})()"

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${serif.variable} ${display.variable} ${mono.variable} ${monoSymbols.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="alternate" type="application/rss+xml" title="Aaryan Singh · Writing" href="/feed.xml" />
        <link rel="me" href="https://github.com/maskjelly" />
        <link rel="me" href="https://x.com/aaryantwt" />
        <link rel="me" href="mailto:aaryan@whiteye.in" />
      </head>
      <body>
        {children}
        <Arrival />
        <Analytics />
      </body>
    </html>
  )
}
