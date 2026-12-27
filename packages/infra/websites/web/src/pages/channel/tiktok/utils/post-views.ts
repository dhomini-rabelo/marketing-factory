import type { TiktokPost, TiktokValue } from '@/api/models/tiktok-round-data'
import { describeMissing, isMissing } from '@/pages/channel/tiktok/utils/round-values'

export type ViewCount = { amount: number; isRounded: boolean }

const WHOLE_NUMBER = /^(\d+|\d{1,3}(,\d{3})+|\d{1,3}(\.\d{3})+)$/
const THOUSAND_SEPARATORS = /[.,]/g
const ABBREVIATED_NUMBER = /^(\d+(?:[.,]\d+)?)\s*(k|mil|m|mi)$/i
const THOUSAND_SUFFIXES = ['k', 'mil']
const THOUSAND = 1000
const MILLION = 1_000_000
const ROUNDED_FORMAT = new Intl.NumberFormat('pt-BR', { notation: 'compact' })

export function readViews(views: TiktokValue): ViewCount | null {
  if (isMissing(views)) return null

  const text = views.trim()

  if (WHOLE_NUMBER.test(text)) {
    return { amount: Number(text.replace(THOUSAND_SEPARATORS, '')), isRounded: false }
  }

  const abbreviated = ABBREVIATED_NUMBER.exec(text)

  if (abbreviated === null) return null

  const value = Number(abbreviated[1].replace(',', '.'))
  const isThousand = THOUSAND_SUFFIXES.includes(abbreviated[2].toLowerCase())
  const multiplier = isThousand ? THOUSAND : MILLION

  return { amount: Math.round(value * multiplier), isRounded: true }
}

export function describeViews(views: TiktokValue): string {
  if (isMissing(views)) return describeMissing(views)

  const count = readViews(views)

  if (count === null) return views

  return count.isRounded
    ? `cerca de ${ROUNDED_FORMAT.format(count.amount)}`
    : count.amount.toLocaleString('pt-BR')
}

export function describeUgcViews({ views }: TiktokPost): string {
  return isMissing(views) ? 'visualizações: sem dado' : `${describeViews(views)} visualizações`
}
