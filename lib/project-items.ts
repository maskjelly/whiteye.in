import profile from "./resume-data.json"
import type { Item } from "@/lib/items"

export const projectItems: (Item & { href: string })[] = [
  {
    title: "instantKV",
    role: "creator",
    description: "Local memory for AI agents. Search past sessions by topic or date, even offline. Written in Rust with an MCP server for OpenCode.",
    href: "https://instantkv.com",
  },
  {
    title: "Morse",
    role: "creator",
    description: "A Rust runtime that keeps agents working when you disconnect. Reconnect to replay a session or catch up on progress.",
    href: "https://github.com/maskjelly/morse",
  },
  {
    title: "rushort",
    role: "creator",
    description: "A URL shortener in Rust backed by SQLite. It handled 1.34M redirects per second in a pipelined loopback test on a four-vCPU VPS.",
    href: "https://github.com/maskjelly/rushort",
  },
  {
    title: "TiVM",
    role: "creator",
    description: "Run desktop tests on Linux and replay what happened with screenshots, video and a test report.",
    href: "https://github.com/maskjelly/TiVM",
  },
  {
    title: "FireScope",
    role: "creator",
    description: "A typed SDK and command-line tool for Firebase functions, emulators and deployment.",
    href: "https://github.com/maskjelly/firescope",
  },
  {
    title: "Rove",
    role: "creator",
    description: "An AI assistant for the terminal that streams its answers, runs commands and publishes a live record of its activity.",
    href: "https://github.com/maskjelly/rove",
  },
  {
    title: "plain corners",
    role: "creator",
    description: "A small Mac app that lets you change the corner radius of your windows.",
    href: "/plain-corners",
  },
  {
    title: "comuse",
    role: "creator",
    description: "Tools that let agents control a computer through MCP.",
    href: "https://github.com/maskjelly/comuse",
  },
]

export const additionalProjects = projectItems.filter(item => !profile.projects.some(p => p.name === item.title))
