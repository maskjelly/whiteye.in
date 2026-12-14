// Preserve published fragments: a heading that already has an id keeps it.
export function headingId(text: string, used: Set<string>, existing?: string) {
  const base = existing || text.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-") || "section"
  let id = base
  for (let n = 2; used.has(id); n++) id = `${base}-${n}`
  used.add(id)
  return id
}
