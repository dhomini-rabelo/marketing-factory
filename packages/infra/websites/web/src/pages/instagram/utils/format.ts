const COMPACT_FROM = 10000
const MILLION_FROM = 999500
const ISO_DATE_LENGTH = 10

export function formatCount(value: number): string {
  if (value < COMPACT_FROM) return value.toLocaleString('pt-BR')
  if (value >= MILLION_FROM) {
    const millions = Math.round(value / 100000) / 10
    return `${millions.toLocaleString('pt-BR')} ${millions < 2 ? 'milhão' : 'milhões'}`
  }
  return `${(value / 1000).toLocaleString('pt-BR', { maximumFractionDigits: value < 100000 ? 1 : 0 })} mil`
}

type AmountInput = {
  value: number
  singular: string
  plural: string
}

export function formatAmount({ value, singular, plural }: AmountInput): string {
  const preposition = value >= MILLION_FROM ? 'de ' : ''
  return `${formatCount(value)} ${preposition}${value === 1 ? singular : plural}`
}

export function formatRatio(value: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
}

export function formatTimes(value: number): string {
  return `${formatRatio(value)} ${Math.round(value * 10) < 20 ? 'vez' : 'vezes'}`
}

export function formatDate(isoDate: string): string {
  return isoDate.slice(0, ISO_DATE_LENGTH).split('-').reverse().join('/')
}
