import type { OpportunitiesChapter } from '@/api/models/youtube-research-chapters'
import type { CrossReadingRow } from '@/layout/utils/research/cross-reading'

export function buildCrossReadingRows(crossReading: OpportunitiesChapter['crossReading']): CrossReadingRow[] {
  return crossReading.map(({ content, ...row }) => ({ ...row, claims: [{ title: 'Conteúdo', claim: content }] }))
}
