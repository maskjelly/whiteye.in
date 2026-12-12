"use client"

import { useState } from "react"
import type { Walkthrough } from "@/lib/walkthroughs"

function Recall() {
  const [k, setK] = useState(5)
  const relevant = [1, 4, 8, 11]
  const found = relevant.filter(rank => rank <= k).length
  return (
    <>
      <h3>How many memories make the cut?</h3>
      <p>In this example, four of twelve sessions contain useful evidence. Move the cutoff to search more results.</p>
      <div className="session-ranks" aria-hidden="true">
        {Array.from({length: 12}, (_, i) =>
          <span key={i} data-relevant={relevant.includes(i + 1)} data-found={i < k}>{i+1}</span>)}
      </div>
      <input type="range" min={1} max={12} value={k} aria-label="Number of results" onChange={e => setK(Number(e.target.value))} />
      <output>Recall@{k} · {found} of 4 found · {found * 25}%</output>
    </>
  )
}

function Pipeline() {
  const [batch, setBatch] = useState(true)
  return (
    <>
      <h3>Same VPS, two workloads</h3>
      <p>Compare the recorded runs. One used 64 connections with a single request in flight per connection. The other used 32 connections with up to 512 requests in flight on each.</p>
      <div className="experiment-controls">
        {[false, true].map(value =>
          <button key={String(value)} aria-pressed={value === batch} onClick={() => setBatch(value)}>
            {value ? "Pipelined" : "One at a time"}
          </button>)}
      </div>
      <div className="throughput"><i style={{ transform: `scaleX(${batch ? 1 : 34423 / 1340000})` }} /></div>
      <output>{batch ? "1.34 million" : "34,423"} redirects per second</output>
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
            {events.map((line,i) => (
              <span key={line} data-waiting={i > 0 && (!step || (index === 1 && !online))}>
                {i > 0 && (!step || (index === 1 && !online)) ? "···" : line}
              </span>
            ))}
          </div>
        ))}
      </div>
      <button onClick={() => setStep((step + 1) % 3)}>{["Disconnect", "Reconnect", "Reset"][step]}</button>
      <output>{["Both have event 1.", "Three events waiting.", "Replayed events 2–4."][step]}</output>
    </>
  )
}

export function Experiment({ slug }: { slug: Walkthrough["slug"] }) {
  return <section className="experiment">
    {slug === "instantkv" ? <Recall /> : slug === "rushort" ? <Pipeline /> : <Replay />}
  </section>
}
