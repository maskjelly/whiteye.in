import type { Metadata } from "next"
import { animatedProfileImage, profileImage, profileTitle, SITE } from "@/lib/profile"
import { Player } from "./player"

export const metadata: Metadata = {
  title: { absolute: profileTitle },
  robots: { index: false, follow: false },
}

export default function CardPage() {
  return <Player poster={profileImage.url.slice(SITE.length)} animation={animatedProfileImage.url.slice(SITE.length)} description={profileImage.alt} />
}
