const title = "Windows XP · Aaryan Singh"
const description = "Explore Aaryan Singh’s projects, work and essays on an interactive pixel-art desktop."

export const metadata = {
  title: "Windows XP",
  description,
  alternates: { canonical: "/xp" },
  openGraph: { title, description, url: "/xp", type: "website" },
  twitter: { title, description, creator: "@aaryantwt", card: "summary_large_image" },
}

// The persistent desktop in the root layout renders the app icons and windows.
// Keeping this route lets articles and other pages share the same desktop session.
export default function HomePage() {
  return null
}
