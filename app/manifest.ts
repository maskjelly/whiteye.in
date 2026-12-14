import type { MetadataRoute } from "next"

export const dynamic = "force-static"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Aaryan Singh",
    short_name: "Aaryan Singh",
    description: "Aaryan Singh’s personal site. Essays and software.",
    start_url: "/",
    display: "standalone",
    background_color: "#f0f2f3",
    theme_color: "#f0f2f3",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  }
}
