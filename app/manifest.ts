import type { MetadataRoute } from "next"

export const dynamic = "force-static"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Aaryan Singh",
    short_name: "Aaryan Singh",
    description: "Aaryan Singh, software engineer from Assam, India. Consumer products at scale, systems in Rust and open source.",
    start_url: "/",
    display: "standalone",
    background_color: "#0d0818",
    theme_color: "#0d0818",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  }
}
