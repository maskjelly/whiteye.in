/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next"
import Link from "next/link"
import { Axis, Colophon, Inscription, Ledger, LedgerRow, MetaBlock, SectionHead } from "@/components/monolith"
import profile from "@/lib/resume-data.json"
import { work as workFor } from "@/lib/works"
import "../projects/works.css"

export const metadata: Metadata = {
  title: "plain corners",
  description:
    "Plain Corners is a small native Mac app that sets the corner radius of windows. It writes two preferences and quits. No daemon, no admin password, no telemetry.",
  alternates: { canonical: "/plain-corners" },
  openGraph: {
    title: "plain corners",
    description:
      "A small native Mac app that sets the corner radius of windows. No daemon, no telemetry, one-click restore.",
    url: "https://whiteye.in/plain-corners",
    siteName: "aaryan",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    title: "plain corners",
    description:
      "A small native Mac app that sets the corner radius of windows. No daemon, no telemetry, one-click restore.",
    card: "summary_large_image",
    creator: "@aaryantwt",
  },
}

/** The same window twice: the default radius, and the one Plain Corners sets. The rounded corners are the subject. */
function CornerComparison() {
  const bars = [0.58, 0.86, 0.7]
  const windows = [
    { x: 1, label: "Before · default macOS", radius: 46, bar: 5, after: false },
    { x: 349, label: "After · Plain Corners 4", radius: 4, bar: 2, after: true },
  ]
  return (
    <>
      <p className="data corners-labels">
        {windows.map(({ label, after }) => <span key={label} data-after={after}>{label}</span>)}
      </p>
      <svg
        viewBox="0 0 640 162"
        role="img"
        aria-label="Two identical windows compared: the default with a large corner radius, and Plain Corners with a small radius"
        className="corners"
      >
        {windows.map(({ x, radius, bar, after }) => (
          <g key={x} data-after={after}>
            <rect className="pane" x={x} y={1} width={290} height={160} rx={radius} />
            <line x1={x} y1={39} x2={x + 290} y2={39} />
            {[0, 1, 2].map(i => <circle key={i} className="light" cx={x + 22 + i * 16} cy={20} r={4} />)}
            {bars.map((w, i) => <rect key={i} className="bar" x={x + 24} y={59 + i * 28} width={242 * w} height={10} rx={bar} />)}
          </g>
        ))}
      </svg>
    </>
  )
}

const presets = [
  { name: "Almost square", radius: "0.1", note: "The smallest radius the app accepts." },
  { name: "Classic", radius: "4", note: "The radius before the redesign." },
  { name: "Subtle", radius: "10", note: "A slight curve." },
  { name: "Rounded", radius: "20", note: "A moderate curve." },
  { name: "The slider", radius: "0.1 – 40", note: "Any value in the range." },
]

const traits = [
  { name: "No background process", note: "Writes two preferences and exits. Nothing keeps running." },
  { name: "No injection, no hooking", note: "Apps read the value themselves at next launch. Nothing touches other processes." },
  { name: "No network, no account", note: "No telemetry, no updater, no sign-in. It makes no network requests." },
  { name: "Small", note: "A 403 KB binary, under 500 lines of Swift including tests, zero dependencies." },
  { name: "Restore", note: "The original values, or their absence, are recorded before the first change. Restore previous puts them back." },
]

export default function PlainCornersPage() {
  return (
    <article className="shaft plain-corners">
      <header className="page-head" data-long>
        <p className="data crumb"><Link href="/projects">Projects</Link> · No. {workFor("plain corners").number} · plain corners</p>
        <Inscription>Window geometry on macOS.</Inscription>
        <Axis tiles={3} seed="plain-corners" />
      </header>

      <section aria-labelledby="abstract">
        <MetaBlock
          status="Working preview"
          rows={[
            ["Version", "0.1.0 preview"],
            ["Licence", "MIT"],
            ["Requires", "macOS 26.5+"],
            ["Build", "Universal"],
          ]}
        />
        <SectionHead id="abstract" tiles={0}>Abstract</SectionHead>
        <p>
          macOS Tahoe and Golden Gate gave every window a much larger corner
          radius and shipped no setting to change it. Plain Corners is a small
          native app that sets the radius: pick a number, apply, reopen your
          apps. It needs no daemon and no admin password, sends no telemetry,
          and can restore the values it found.
        </p>
      </section>

      <section aria-labelledby="problem">
        <SectionHead id="problem">The problem</SectionHead>
        <p>
          The redesign increased the corner radius of every window. System
          Settings has options for accent colors and scrollbars, but none for
          the corner radius.
        </p>
        <p>
          The value lives in an undocumented preference. Without this app,
          the only way to change it is <code>defaults write</code> in
          Terminal.
        </p>
        <figure className="plate">
          <CornerComparison />
          <figcaption>
            Illustrative comparison; the shipped radius varies by macOS
            version and app. Plain Corners accepts 0.1 to 40, or removes the
            override so macOS decides.
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="fix">
        <SectionHead id="fix">The fix</SectionHead>
        <p>
          Plain Corners edits two preference keys and quits:{" "}
          <code>NSConvolutionOverride1</code> for window corners and{" "}
          <code>NSSplitViewItemGlassMinimumCornerRadius</code> for floating
          sidebars. Your apps pick the values up at launch. Nothing is
          injected, patched, or hooked. These are the same two values you
          could set by hand, with a preview, presets, and a restore point.
        </p>
        <figure className="plate">
          <img
            src="/plain-corners/screenshot.png"
            alt="The Plain Corners app window: four presets, a radius slider, an illustrative preview, and apply and restore buttons"
            width={548}
            height={688}
            loading="lazy"
          />
          <figcaption>
            The whole app: four presets, one slider, one preview. Apply, then
            reopen your apps.
          </figcaption>
        </figure>
        <Ledger>
          {presets.map(p => <LedgerRow key={p.name} name={p.name} note={p.note} data={`Radius ${p.radius}`} />)}
        </Ledger>
      </section>

      <section aria-labelledby="light">
        <SectionHead id="light">Light by design</SectionHead>
        <p>
          Plain Corners is not a service or a menu-bar app. It writes two
          preferences and quits.
        </p>
        <Ledger>
          {traits.map(t => <LedgerRow key={t.name} name={t.name} note={t.note} />)}
        </Ledger>
      </section>

      <section aria-labelledby="honest">
        <SectionHead id="honest">Limitations</SectionHead>
        <p>
          The preferences are undocumented. Native windows follow them;
          Electron and custom-drawn windows may not; borderless terminals
          stay square. Apple can remove these keys in any macOS update.
        </p>
        <p>
          The 0.1.0 release is a working preview. It is ad-hoc signed rather
          than notarized, so macOS will ask you to approve it once (Privacy
          &amp; Security → Open Anyway). The build is universal, but only
          Apple silicon has been exercised so far.
        </p>
      </section>

      <section aria-labelledby="get">
        <SectionHead id="get">Get it</SectionHead>
        <p>
          <strong>Plain Corners · 0.1.0 preview</strong>
          <span className="data release">macOS 26.5+ · Universal (arm64 + x86_64) · MIT licensed · 456 KB</span>
        </p>
        <p className="onward">
          <a href="https://github.com/maskjelly/plain-corners/releases/latest" target="_blank" rel="noreferrer">Download</a>
          <a href="https://github.com/maskjelly/plain-corners" target="_blank" rel="noreferrer">Source</a>
        </p>
        <p className="checksum">
          <code>shasum -a 256 PlainCorners-0.1.0-preview.zip</code> · compare with <code>SHA256SUMS.txt</code> before opening
        </p>
      </section>

      <Colophon cite={{ title: "Window geometry on macOS.", year: new Date(profile.updated).getUTCFullYear(), path: "/plain-corners" }} />
    </article>
  )
}
