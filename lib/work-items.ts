import type { Item } from "@/lib/items"

import { currentJob } from "./profile"

export const currentRole: Item = {
  title: currentJob.company,
  role: currentJob.role,
  period: currentJob.period,
  description: currentJob.bullets[0],
  href: currentJob.url,
}

export const workItems: Item[] = [
  currentRole,
  {
    title: "Open source",
    role: "contributor",
    period: "now",
    description: "Occasional contributor to Atuin, ast-grep, git-cliff and Podman Desktop.",
    href: "/resume#open-source",
  },
  {
    title: "ReferRush",
    role: "founding engineer",
    period: "feb 2025 — sep 2026",
    description: "Worked on Shopify integrations, WhatsApp referrals and UPI payouts.",
    href: "https://referrush.com",
  },
  {
    title: "Extraordinary.club",
    role: "backend engineer",
    period: "jan 2024 — jan 2025",
    description: "Built indexes, search and the customer directory powering onboarding.",
  },
  {
    title: "FnBC.ltd",
    role: "founder & software engineer",
    period: "oct 2022 — nov 2024",
    description: "Ran an agency for small businesses and sourced custom parts from manufacturers in four countries.",
  },
  {
    title: "MailTime Email Client",
    role: "software engineer",
    period: "oct 2022 — sep 2024",
    description: "Engineered email indexing, search and automation.",
  },
  {
    title: "Rice University",
    role: "independent security research",
    period: "age 17",
    description: "Found and responsibly disclosed SQL injection on rice.edu.",
  },
]
