import { TiktokMediaFormat, type TiktokNotCollected } from '@/api/models/tiktok-round-data'
import type { Tally } from '@/pages/channel/tiktok/utils/tally-sheets'

const EXPECTED_FORMATS = [TiktokMediaFormat.CAROUSEL, TiktokMediaFormat.IMAGE]

export type FormatGap = { format: string; reason: string }

function describeAbsence(total: number) {
  return total === 1 ? 'não apareceu no único item anotado' : `não apareceu nos ${total} itens anotados`
}

export function listFormatGaps(formats: Tally, notCollected: TiktokNotCollected[]): FormatGap[] {
  if (formats.total === 0) return []

  return EXPECTED_FORMATS.filter((format) => formats.rows.every((row) => row.label !== format)).map((format) => {
    const declared = notCollected.find((entry) => entry.item === `Formato: ${format}`)

    return { format, reason: declared ? `sem dado: ${declared.reason}` : describeAbsence(formats.total) }
  })
}
