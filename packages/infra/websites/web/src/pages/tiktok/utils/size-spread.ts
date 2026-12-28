import type { TiktokSizeEstimate } from '@/api/models/tiktok-round-data'

type Projection = { amount: number; currency: string; unit: string; text: string }

const PROJECTION_PATTERN = /^(US\$|R\$|€)\s*(\d{1,3}(?:\.\d{3})*(?:,\d+)?)\s*(mil|mi|bi|tri)\s*\(\d{4}\)$/
const MIN_PROJECTIONS = 2

function parseProjection(text: string): Projection | null {
  const match = PROJECTION_PATTERN.exec(text.trim())

  if (!match) return null

  const amount = Number(match[2].replaceAll('.', '').replace(',', '.'))

  return { amount, currency: match[1], unit: match[3], text: text.trim() }
}

export function describeSizeSpread(sizes: TiktokSizeEstimate[]): string | null {
  const parsed = sizes.map((size) => parseProjection(size.projection))
  const projections = parsed.filter((projection) => projection !== null)
  const isEveryReadable = projections.length === sizes.length

  if (!isEveryReadable || projections.length < MIN_PROJECTIONS) return null

  const [smallest, ...others] = [...projections].sort((first, second) => first.amount - second.amount)
  const largest = others[others.length - 1]
  const isComparable = others.every(
    (projection) => projection.currency === smallest.currency && projection.unit === smallest.unit,
  )

  if (!isComparable) return null

  const difference = (largest.amount - smallest.amount).toLocaleString('pt-BR', { maximumFractionDigits: 2 })

  return `As projeções vão de ${smallest.text} a ${largest.text}, uma diferença de ${smallest.currency} ${difference} ${smallest.unit}`
}
