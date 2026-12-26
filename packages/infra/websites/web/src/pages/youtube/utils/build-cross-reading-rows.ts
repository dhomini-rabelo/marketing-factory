import type { OpportunitiesChapter } from '@/api/models/youtube-research-chapters'
import type { CrossReadingRow } from '@/layout/utils/research/cross-reading'

export function buildCrossReadingRows(crossReading: OpportunitiesChapter['crossReading']): CrossReadingRow[] {
  return crossReading.map(({ customers, promisedBy, criticized, content, ...row }) => ({
    ...row,
    claims: [
      { title: 'Cliente diz', claim: customers },
      { title: 'Quem promete', claim: promisedBy },
      { title: 'Quem é criticado', claim: criticized },
      { title: 'Conteúdo', claim: content },
    ],
  }))
}
