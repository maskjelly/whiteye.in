import type { Metadata } from "next"
import Link from "next/link"
import { Keypad } from "@/components/keypad"
import { posts } from "@/lib/posts"
import { profileImage, SITE } from "@/lib/profile"
import { author, JsonLd } from "@/lib/structured-data"
import "./play.css"

const title = "Six keys · Aaryan Singh"
const description = "Play a melody, solve the daily Star Trails puzzle or open Windows XP on Aaryan Singh’s six-key keyboard."
const url = `${SITE}/play`

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  robots: { index: false },
  alternates: { canonical: url },
  openGraph: { title, description, url, images: [profileImage], type: "website" },
  twitter: { title, description, images: [profileImage], card: "summary_large_image" },
}

export default function PlayPage() {
  return (
    <article className="play-page">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        url,
        author,
        description,
        isPartOf: { "@id": `${SITE}/#website` },
      }} />
      <h1 className="page-title">Six keys</h1>
      <p>
        I type on a <Link href="/uses">Keychron K1</Link>. I made this little keyboard for the things
        I wish had their own keys. Try Music first.
      </p>
      <noscript>
        <p>The keyboard needs JavaScript. You can still <Link href="/blog">read my essays</Link> or <Link href="/about">explore my answers</Link>.</p>
      </noscript>
      <div className="play-board">
        <Keypad essays={posts.map(post => post.slug)} />
      </div>
      <section className="play-guide" aria-labelledby="play-shortcuts">
        <h2 id="play-shortcuts">Keyboard shortcuts</h2>
        <p>
          Press <kbd>M</kbd> for music, then try <kbd>A S D F G H</kbd>. Press <kbd>L</kbd> to loop
          the notes you play and <kbd>Esc</kbd> to stop.
        </p>
        <p>
          Use <kbd>G</kbd> for the daily Star Trails puzzle, <kbd>K</kbd> for the terminal
          or <kbd>X</kbd> for <Link href="/xp">Windows XP</Link>. Press <kbd>T</kbd> to change
          the theme or <kbd>R</kbd> for a random essay.
        </p>
      </section>
    </article>
  )
}
