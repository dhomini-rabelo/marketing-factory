import { type XIndicator, XIndicatorNote, XIndicatorUnit } from '@/api/models/x-indicators'

const X_LOCALE = 'pt-BR'
const NON_BREAKING_SPACE = /\u00a0/g
const MINUS_SIGN = '−'
const PER_THOUSAND_KEY_SUFFIX = 'PerThousandViews'

export const X_NOT_SHOWN = 'não mostrado'
export const X_NOT_CALCULATED = 'não calculado'
export const X_LOAD_FAILED = 'não foi possível carregar'
export const X_YIELD_HINT = '1× = o normal da conta'
export const X_NOT_COMPARABLE_HINT = 'não comparável com a rodada anterior'

export function formatXCount(value: number | null, isApproximate = false): string {
  if (value === null) {
    return X_NOT_SHOWN
  }

  if (!isApproximate) {
    return formatXAmount(value)
  }

  const compact = value.toLocaleString(X_LOCALE, {
    notation: 'compact',
    maximumFractionDigits: 1,
  })
  return `≈ ${compact.replace(NON_BREAKING_SPACE, ' ')}`
}

export function isXYield({ key, unit }: XIndicator): boolean {
  return unit === XIndicatorUnit.RATIO && !key.endsWith(PER_THOUSAND_KEY_SUFFIX)
}

export function formatXValue(value: number, unit: XIndicatorUnit): string {
  if (unit === XIndicatorUnit.RATIO) {
    return `${formatXDecimal(value)}×`
  }

  if (unit === XIndicatorUnit.PERCENT) {
    return `${formatXAmount(value)}%`
  }

  if (unit === XIndicatorUnit.PER_WEEK) {
    return `${formatXAmount(value)} por semana`
  }

  return formatXAmount(value)
}

export function formatXFewPosts(samples: number[]): string {
  return `poucos posts (${samples.join(', ')})`
}

export function formatXIndicatorNumber(indicator: XIndicator, isApproximate = false): string {
  const { value, unit, note } = indicator

  if (value === null) {
    return note === XIndicatorNote.NOT_CALCULATED ? X_NOT_CALCULATED : X_NOT_SHOWN
  }

  if (isApproximate) {
    return formatXCount(value, true)
  }

  const isRate = unit === XIndicatorUnit.RATIO && !isXYield(indicator)

  return isRate ? formatXDecimal(value) : formatXValue(value, unit)
}

export function formatXIndicator(indicator: XIndicator, isApproximate = false): string {
  const { value, note, sample } = indicator
  const text = formatXIndicatorNumber(indicator, isApproximate)

  if (value === null) {
    return text
  }

  if (note === XIndicatorNote.FEW_POSTS) {
    return `${text} · ${formatXFewPosts([sample])}`
  }

  if (note === XIndicatorNote.SMALL_BASE) {
    return `${text} · base pequena (${sample})`
  }

  return text
}

export function formatXChange(indicator: XIndicator, isApproximate = false): string | null {
  const { value, previous } = indicator

  if (value === null || previous === null) {
    return null
  }

  const change = value - previous
  const sign = change < 0 ? MINUS_SIGN : '+'
  const mark = isApproximate ? '≈ ' : ''
  return `(${mark}${sign}${formatXAmount(Math.abs(change))})`
}

function formatXAmount(value: number): string {
  return value.toLocaleString(X_LOCALE, { maximumFractionDigits: 1 })
}

function formatXDecimal(value: number): string {
  return value.toLocaleString(X_LOCALE, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
}
