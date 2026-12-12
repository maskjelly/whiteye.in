import Link from "next/link"
import { SiGithub, SiX } from "react-icons/si"
import { NightTrain, Location } from "@/components/desk"
import { DeskMenu } from "@/components/desk-menu"
import { currentJob } from "@/lib/profile"
import profile from "@/lib/resume-data.json"

export const metadata = {
  title: "Night train",
  alternates: { canonical: "/train" },
  robots: { index: false, follow: true },
}

export default function Train() {
  return (
    <div className="home" id="room">
      <div className="intro">
        <h1>{profile.name}</h1>
        <p>{currentJob.role} at <a href={currentJob.url}>{currentJob.company}</a></p>
        <DeskMenu />
      </div>
      <div className="quick-links">
        <a href="https://github.com/maskjelly" aria-label="GitHub" title="GitHub"><SiGithub /></a>
        <a href="https://x.com/aaryantwt" aria-label="X" title="X"><SiX /></a>
        <Link href="/">Back home</Link>
      </div>
      <Location />
      <NightTrain />
    </div>
  )
}
