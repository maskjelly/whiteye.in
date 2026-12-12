import type { Metadata } from "next"
import { profileImage, profileTitle, SITE } from "@/lib/profile"
import { Player } from "./player"

export const metadata: Metadata = {
  title: { absolute: profileTitle },
  robots: { index: false, follow: false },
}

export default function CardPage() {
  return <Player poster={profileImage.url.slice(SITE.length)} description={profileTitle + ". A night train crosses the Brahmaputra in Assam."} />
}
