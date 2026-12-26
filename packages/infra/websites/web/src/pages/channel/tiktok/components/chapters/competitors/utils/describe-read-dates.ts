import type { TiktokBrazilRow } from '@/api/models/tiktok-round-data'
import { describeDate } from '@/pages/channel/tiktok/utils/round-values'

export function describeReadDates(rows: TiktokBrazilRow[]): string | null {
  const dates = rows
    .flatMap(({ site, priceInReais, transcription, support, brazilianCustomer }) =>
      [site, priceInReais, transcription, support, brazilianCustomer].flatMap((claim) => claim.evidences),
    )
    .filter((evidence) => !evidence.example)
    .map((evidence) => evidence.readAt)
    .sort()
  const first = dates.at(0)
  const last = dates.at(-1)

  if (!first || !last) return null

  return first === last ? `lido em ${describeDate(first)}` : `lido entre ${describeDate(first)} e ${describeDate(last)}`
}
