import { profileTitle, profileDescription as description } from "@/lib/profile"
import type { Metadata } from "next"
import profile from "@/lib/resume-data.json"
import { Resume } from "@/components/resume"
import { JsonLd, person, projectList, PERSON_ID, SITE } from "@/lib/structured-data"
import "../profile.css"

export const dynamic = "force-static"
const title = `Résumé · ${profileTitle}`

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "https://whiteye.in/resume" },
  openGraph: {
    title,
    description,
    url: "https://whiteye.in/resume",
    type: "profile",
  },
  twitter: { title, description, card: "summary_large_image" },
}

export default function ResumePage() {
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      person(),
      {
        "@type": "ProfilePage", "@id": "https://whiteye.in/resume#page",
        url: "https://whiteye.in/resume", name: title,
        dateModified: profile.updated, mainEntity: { "@id": PERSON_ID }, isPartOf: { "@id": `${SITE}/#website` },
        inLanguage: "en", description,
      },
      projectList(),
    ],
  }

  return (
    <>
      <JsonLd data={structured} />
      <Resume />
    </>
  )
}
