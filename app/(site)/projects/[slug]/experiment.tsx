"use client"

import { useState } from "react"
import { hash, seeded, tessera } from "@/components/monolith/tessera"
import type { Walkthrough } from "@/lib/walkthroughs"

const PITCH = 10

/** A panel of hand-cut tiles, `columns` wide, cut the same way on the server and in the browser.
    These are drawn four times the size of the calendar's, so the joints wander half as far. */
function cut(seed: string, count: number, columns: number) {
  const rand = seeded(hash(seed))
  return Array.from({ length: count }, (_, i) =>
    tessera(rand, (i % columns) * PITCH, Math.floor(i / columns) * PITCH, PITCH, 1.3, 0.24))
}

const SESSIONS = 12
const relevant = [1, 4, 8, 11]
const ranks = cut("recall", SESSIONS, SESSIONS)
const recallAt = (k: number) => relevant.filter(rank => rank <= k).length

function Recall() {
  const [k, setK] = useState(5)
  const found = recallAt(k)
  return (
    <>
      <h3>How many memories make the cut?</h3>
      <p>In this example, four of twelve sessions contain useful evidence. Move the cutoff to search more results.</p>
      <div className="recall" aria-hidden="true">
        <svg viewBox={`0 0 ${PITCH * SESSIONS} ${PITCH}`} className="tiles session-ranks" focusable="false">
          {ranks.map((d, i) => <path key={i} d={d} data-relevant={relevant.includes(i + 1)} data-found={i < k} />)}
        </svg>
        <div className="rank-numbers">
          {ranks.map((_, i) => <span key={i} data-relevant={relevant.includes(i + 1)} data-found={i < k}>{i + 1}</span>)}
        </div>
      </div>
      <input type="range" min={1} max={SESSIONS} value={k} aria-label="Number of results" onChange={e => setK(Number(e.target.value))} />
      <output className="readout">
        <span className="data">Recall@{k} · {found} of 4 found</span>
        <span className="sr-only"> · </span>
        <b>{found * 25}%</b>
      </output>
      <p className="data key" aria-hidden="true">
        <span><i data-relevant="true" data-found="true" />Evidence, found</span>
        <span><i data-relevant="true" data-found="false" />Evidence, missed</span>
        <span><i />Searched</span>
      </p>
      <p className="static">
        Without scripts the cutoff stays at 5. A cutoff of 1 finds {recallAt(1)} of the 4 sessions, 4 finds {recallAt(4)},
        8 finds {recallAt(8)} and 11 finds all {recallAt(11)}.
      </p>
    </>
  )
}

const RUNS = { single: 34_423, pipelined: 1_340_000 }
const TILES = Math.round(RUNS.pipelined / RUNS.single)   // 39: one tile is the unpipelined run
const COLUMNS = 13
const field = cut("pipeline", TILES, COLUMNS)

function Pipeline() {
  const [batch, setBatch] = useState(true)
  return (
    <>
      <h3>Same VPS, two workloads</h3>
      <p>Compare the recorded runs. One used 64 connections with a single request in flight per connection. The other used 32 connections with up to 512 requests in flight on each.</p>
      <div className="experiment-controls">
        {[false, true].map(value =>
          <button key={String(value)} type="button" aria-pressed={value === batch} onClick={() => setBatch(value)}>
            {value ? "Pipelined" : "One at a time"}
          </button>)}
      </div>
      <svg viewBox={`0 0 ${PITCH * COLUMNS} ${PITCH * TILES / COLUMNS}`} className="tiles throughput" aria-hidden="true" focusable="false">
        {field.map((d, i) => <path key={i} d={d} data-lit={batch || i === 0} />)}
      </svg>
      <output className="readout">
        <b>{batch ? "1.34 million" : "34,423"}</b>
        <span className="data"> redirects per second</span>
      </output>
      <p className="data key" aria-hidden="true">
        <span><i data-lit="true" />One tile is about {Math.round(RUNS.pipelined / TILES / 1000)},000 redirects a second</span>
      </p>
      <p className="static">
        Without scripts this shows the pipelined run. One request at a time, the same VPS served 34,423 redirects per second, which is one tile of the {TILES}.
      </p>
    </>
  )
}

const events = ["Task received", "Build finished", "Tests passed", "Report saved"]

function Replay() {
  const [step, setStep] = useState(0)
  const online = step !== 1
  return (
    <>
      <h3>Disconnect mid-build</h3>
      <p>Simulated session. Watch which events reach the laptop while the worker runs.</p>
      <div className="replay">
        {["Worker", "Laptop"].map((label, index) => (
          <div key={label}>
            <strong>{label}{index === 1 && !online && " · offline"}</strong>
            {events.map((line, i) => {
              const waiting = i > 0 && (!step || (index === 1 && !online))
              return <span key={line} data-waiting={waiting}>{waiting ? "···" : line}</span>
            })}
          </div>
        ))}
      </div>
      <div className="experiment-controls">
        <button type="button" onClick={() => setStep((step + 1) % 3)}>{["Disconnect", "Reconnect", "Reset"][step]}</button>
        <output>{["Both have event 1.", "Three events waiting.", "Replayed events 2–4."][step]}</output>
      </div>
      <p className="static">
        Without scripts this shows the start: both sides have event 1. While the laptop is offline the worker finishes events 2–4,
        and on reconnect they are replayed to the laptop.
      </p>
    </>
  )
}

export function Experiment({ slug }: { slug: Walkthrough["slug"] }) {
  return <section className="experiment" aria-label="Experiment">
    <p className="data label">Experiment</p>
    {slug === "instantkv" ? <Recall /> : slug === "rushort" ? <Pipeline /> : <Replay />}
  </section>
}
