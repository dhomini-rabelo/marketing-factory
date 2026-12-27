import {
  TiktokGapMissing,
  type TiktokCrossReadingRow,
  type TiktokGap,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import { listAnnotatedItems } from '@/pages/channel/tiktok/utils/annotated-items'

export type ContentCoverage =
  | { kind: 'notCollected' }
  | { kind: 'absent'; total: number }
  | { kind: 'present'; count: number; total: number }

export function readContentCoverage(data: TiktokRoundData, row: TiktokCrossReadingRow): ContentCoverage {
  const items = listAnnotatedItems(data, row.market)
  const total = items.length

  if (total === 0) return { kind: 'notCollected' }

  const count = items.filter((item) => item.sheet.theme.text === row.contentTheme).length

  return count === 0 ? { kind: 'absent', total } : { kind: 'present', count, total }
}

export function describeContentCoverage(coverage: ContentCoverage): string {
  if (coverage.kind === 'notCollected') return 'não coletado'

  const isSingleItem = coverage.total === 1

  if (coverage.kind === 'absent') {
    return isSingleItem ? 'não apareceu no único item anotado' : `não apareceu nos ${coverage.total} itens anotados`
  }

  return `${coverage.count} de ${coverage.total} ${isSingleItem ? 'item anotado' : 'itens anotados'}`
}

export function splitGaps(data: TiktokRoundData): { shown: TiktokGap[]; hiddenWithoutContent: TiktokGap[] } {
  const isWithoutContent = (gap: TiktokGap) => {
    if (gap.missing !== TiktokGapMissing.CONTENT) return false

    const row = data.opportunities.crossReading.find((candidate) => candidate.id === gap.crossReadingId)

    return row !== undefined && readContentCoverage(data, row).kind === 'notCollected'
  }

  return {
    shown: data.opportunities.gaps.filter((gap) => !isWithoutContent(gap)),
    hiddenWithoutContent: data.opportunities.gaps.filter(isWithoutContent),
  }
}
