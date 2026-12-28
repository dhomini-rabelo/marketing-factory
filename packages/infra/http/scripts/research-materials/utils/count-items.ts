export function countByLabel(labels: string[]) {
  const counts = new Map<string, number>()

  for (const label of [...labels].sort()) {
    counts.set(label, (counts.get(label) ?? 0) + 1)
  }

  return counts
}

export function describeCounts(counts: Map<string, number>) {
  return [...counts].map(([label, total]) => `${label}: ${total}`).join('; ')
}
