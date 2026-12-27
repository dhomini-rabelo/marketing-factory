import type { MarketSummaryChapter } from '@/api/models/market-research'
import type { CrossReadingRow } from '@/layout/utils/research/cross-reading'

export function buildCrossReadingRows(crossReading: MarketSummaryChapter['crossReading']): CrossReadingRow[] {
  return crossReading.map(({ customers, promisedBy, criticized, ...row }) => ({
    ...row,
    claims: [
      { title: 'Cliente diz', claim: customers },
      { title: 'Quem promete', claim: promisedBy },
      { title: 'Quem é criticado', claim: criticized },
    ],
  }))
}
