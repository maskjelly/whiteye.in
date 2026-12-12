import type { Metadata, Viewport } from "next"
import "./globals.css"
import { Analytics } from "@/components/analytics"
import { Arrival } from "@/components/arrival"

import { profileTitle, profileDescription as description, SITE } from "@/lib/profile"

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: profileTitle,
    template: "%s · Aaryan Singh",
  },
  description,
  applicationName: "whiteye.in",
  authors: [{ name: "Aaryan Singh", url: SITE }],
  creator: "Aaryan Singh",
  publisher: "Aaryan Singh",
  openGraph: {
    title: profileTitle,
    description,
    siteName: "Aaryan Singh",
    locale: "en_US",
    type: "website",
  },
  robots: {
    "max-video-preview": -1,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
  twitter: {
    title: profileTitle,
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
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-art="monsoon" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            const root = document.documentElement
            const art = localStorage.getItem("whiteye-art")
            const theme = localStorage.getItem("whiteye-theme")
            if (["monsoon", "original", "handheld", "print"].includes(art)) root.dataset.art = art
            if (theme === "day" || (!theme && root.dataset.art === "monsoon" && !location.pathname.startsWith("/xp"))) root.dataset.theme = "day"
          } catch {}
        ` }} />
        <link rel="alternate" type="application/rss+xml" title="Aaryan Singh · Writing" href={`${SITE}/feed.xml`} />
        <link rel="me" href="https://github.com/maskjelly" />
        <link rel="me" href="https://x.com/aaryantwt" />
        <link rel="me" href="mailto:aaryan@whiteye.in" />
      </head>
      <body>
        {children}
        <Analytics />
        <Arrival />
      </body>
    </html>
  )
}
