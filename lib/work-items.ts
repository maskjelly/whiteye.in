import type { Item } from "@/lib/items"

export const currentRole: Item = {
  title: "LinkMe",
  role: "founding engineer",
  period: "dec 2026 — now",
  description: "The creator platform for consumers and businesses.",
  href: "https://link.me",
}

export const workItems: Item[] = [
  currentRole,
  {
    title: "Open source",
    role: "contributor",
    period: "now",
    description: "Part-time maintainer of Atuin, Podman Desktop and WebTUI.",
    href: "/resume#open-source",
  },
  {
    title: "ReferRush",
    role: "founding engineer",
    period: "feb 2025 — sep 2026",
    description: "Built from the first commit: Shopify installs, WhatsApp referrals, UPI payouts and production recovery.",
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
    description: "Ran a software agency, building AI agents and full-stack products for clients.",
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
