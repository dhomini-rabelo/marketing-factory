export function buildXCompetitorKey(competitorName: string, path: string): string {
  return `competitor/${encodeURIComponent(competitorName)}/${path}`
}
