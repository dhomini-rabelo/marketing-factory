import { TiktokEvidenceWarning, type TiktokWebEvidence } from '@/api/models/tiktok-round-data'

export function describeSearchOnly(evidences: TiktokWebEvidence[]): string | null {
  const searchOnly = evidences.filter((evidence) =>
    evidence.warnings.includes(TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH),
  )

  if (searchOnly.length === 0) return null

  const sources = evidences.length === 1 ? 'fonte' : 'fontes'

  return `${TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH}: ${searchOnly.length} de ${evidences.length} ${sources}`
}
