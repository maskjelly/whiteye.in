/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next"
import { Caption, Figure } from "@/components/figure"

export const metadata: Metadata = {
  title: "plain corners",
  description:
    "Plain Corners is a native Mac app for setting the corner radius of your windows, with no daemon, admin password or telemetry.",
  alternates: { canonical: "/plain-corners" },
  openGraph: {
    title: "plain corners",
    description:
      "A native Mac app for setting the corner radius of your windows, with no daemon, no telemetry and one-click restore.",
    url: "https://whiteye.in/plain-corners",
    siteName: "Aaryan Singh",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    title: "plain corners",
    description:
      "A native Mac app for setting the corner radius of your windows, with no daemon, no telemetry and one-click restore.",
    card: "summary_large_image",
    creator: "@aaryantwt",
  },
}

const ACCENT = "var(--accent)"
const DIM = "var(--fg-3)"
const LINE = "var(--line-strong)"
const FILL = "var(--surface)"

function CornerComparison() {
  const bars = [0.58, 0.86, 0.7]
  return (
    <svg
      viewBox="0 0 720 250"
      style={{ minWidth: 0 }}
      role="img"
      aria-label="Two identical windows compared: the default with a large pill-shaped corner radius, and Plain Corners with a small radius"
    >
      <text x={40} y={30} fill={DIM} fontSize={19} fontFamily="var(--font-mono)">
        Before: default macOS
      </text>
      <rect x={40} y={48} width={290} height={160} rx={46} fill={FILL} stroke={LINE} strokeWidth={1.2} />
      <line x1={40} y1={86} x2={330} y2={86} stroke={LINE} strokeWidth={1} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={62 + i * 16} cy={67} r={4} fill="var(--bg)" stroke={DIM} strokeWidth={1} />
      ))}
      {bars.map((w, i) => (
        <rect key={i} x={64} y={106 + i * 28} width={242 * w} height={10} rx={5} fill="var(--line)" />
      ))}

      <text x={400} y={30} fill={ACCENT} fontSize={19} fontFamily="var(--font-mono)">
        After: Plain Corners at 4
      </text>
      <rect x={400} y={48} width={290} height={160} rx={4} fill={FILL} stroke={ACCENT} strokeWidth={1.2} />
      <line x1={400} y1={86} x2={690} y2={86} stroke={ACCENT} strokeWidth={1} opacity={0.45} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={422 + i * 16} cy={67} r={4} fill="var(--bg)" stroke={DIM} strokeWidth={1} />
      ))}
      {bars.map((w, i) => (
        <rect key={i} x={424} y={106 + i * 28} width={242 * w} height={10} rx={2} fill="var(--line)" />
      ))}
    </svg>
  )
}

const presets = [
  { name: "Almost square (0.1)", note: "The smallest radius" },
  { name: "Classic (4)", note: "Close to earlier macOS versions" },
  { name: "Subtle (10)", note: "A slight curve" },
  { name: "Rounded (20)", note: "A moderate curve" },
  { name: "Custom (0.1 to 40)", note: "Set with a slider" },
]

const traits = [
  { name: "No background process", note: "Writes two preferences and exits." },
  { name: "No injection or hooking", note: "Apps read the value natively at next launch. No other process is touched." },
  { name: "No network, no account", note: "No telemetry, updater or sign-in." },
  { name: "Small", note: "A 403 KB binary, under 500 lines of Swift including tests, with no dependencies." },
  { name: "Restore", note: "The original values, or their absence, are recorded before the first change so they can be put back." },
]

export default function PlainCornersPage() {
  return (
    <>
      <header className="page-header">
        <h1 className="page-title">
          Set your own window corners
        </h1>
        <p className="page-intro">
            Recent versions of macOS give many native windows large rounded corners, with no setting to change them.
            Plain Corners is a small native app that sets the window radius. Pick a number, apply it and reopen your apps.
            One click restores the original values.
          </p>
        <p className="page-meta">
          Plain Corners 0.1.0 preview, MIT licensed, for macOS 26.5 and later
        </p>
      </header>

      <section className="section-block">
        <div className="section-heading">
          <h2 className="section-title">The problem</h2>
        </div>
        <div className="prose-mono">
          <p>
            The default corner radius is large and fixed. System Settings has options for
            accent colors and scrollbars, but none for window shape.
          </p>
          <p>
            The value lives in an undocumented preference. Without an app, changing it means running{" "}
            <code>defaults write</code> in Terminal.
          </p>
          <Figure>
            <CornerComparison />
            <Caption>
            Illustrative comparison. The default radius varies by macOS version and app. Plain Corners accepts 0.1 to 40, or
              returns the value to macOS.
          </Caption>
          </Figure>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <h2 className="section-title">How it works</h2>
        </div>
        <div className="prose-mono">
          <p>
            Plain Corners edits two preference keys and quits: <code>NSConvolutionOverride1</code> for window corners and{" "}
            <code>NSSplitViewItemGlassMinimumCornerRadius</code> for floating sidebars. Apps pick up the values at launch.
            These are the same values you could set by hand, with a preview, presets and a restore point.
          </p>
          <Figure>
            <img
              src="/plain-corners/screenshot.png"
              alt="The Plain Corners app window: four presets, a radius slider, an illustrative preview, and apply and restore buttons"
              style={{ width: "100%", display: "block", border: "1px solid var(--line)", borderRadius: "6px" }}
            />
            <Caption>
            Four presets, one slider and a preview. Apply, then reopen your apps.
          </Caption>
          </Figure>
        </div>
        <div className="uses-list">
          {presets.map((p) => (
            <p className="uses-row" key={p.name}>
              <span className="uses-name">{p.name}</span>
              <span className="uses-note">{p.note}</span>
            </p>
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <h2 className="section-title">Design</h2>
        </div>
        <div className="prose-mono">
          <p>
            The app does one job and exits.
          </p>
        </div>
        <div className="uses-list">
          {traits.map((t) => (
            <p className="uses-row" key={t.name}>
              <span className="uses-name">{t.name}</span>
              <span className="uses-note">{t.note}</span>
            </p>
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <h2 className="section-title">Limitations</h2>
        </div>
        <div className="prose-mono">
          <p>
            The preferences are undocumented. Native windows follow them. Electron and custom-drawn windows may not, and
            borderless terminals stay square. Apple can remove these keys in any macOS update.
          </p>
          <p>
            Version 0.1.0 is a working preview. It is ad-hoc signed rather than notarized, so macOS asks you to approve it
            once under Privacy &amp; Security. The build is universal, but only Apple silicon has been tested.
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <h2 className="section-title">Download</h2>
        </div>
        <div>
          <p className="entry-name">Plain Corners 0.1.0 preview</p>
          <p className="entry-description">
            macOS 26.5 and later, universal (arm64 and x86_64), MIT licensed, 456 KB
          </p>
          <p className="link-row">
            <a href="https://github.com/maskjelly/plain-corners/releases/latest" target="_blank" rel="noreferrer">
              Download
            </a>
            <a href="https://github.com/maskjelly/plain-corners" target="_blank" rel="noreferrer">
              Source
            </a>
          </p>
          <p className="entry-meta" style={{ marginTop: "1rem" }}>
            Before opening, run <code>shasum -a 256 PlainCorners-0.1.0-preview.zip</code> and compare the result with SHA256SUMS.txt.
          </p>
        </div>
      </section>
    </>
  )
}
