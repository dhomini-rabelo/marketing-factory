import type { TiktokEvidence, TiktokMissing } from '@/api/models/tiktok-round-data'
import { formatCalendarDate } from '@/layout/utils/format-calendar-date'

export const NOT_INFORMED = 'não informado'

const MISSING_PREFIXES = [
  'não coletado',
  'procurado',
  'não pesquisado',
  'não achado',
  'sem dado',
  'não informado',
  'não dá para saber',
  'não confirmado',
]
const FULL_DATE = /^\d{4}-\d{2}-\d{2}$/
const WEB_ADDRESS = /^https?:\/\//i

export function isMissing(value: unknown): value is TiktokMissing {
  return typeof value === 'object' && value !== null && 'missing' in value
}

export function describeMissing(value: TiktokMissing): string {
  const hasPrefix = MISSING_PREFIXES.some((prefix) => value.missing.toLowerCase().startsWith(prefix))

  return hasPrefix ? value.missing : `não coletado: ${value.missing}`
}

export function readListed(value: string | { other: string }): string {
  return typeof value === 'string' ? value : value.other
}

export function describeDate(value: string): string {
  return FULL_DATE.test(value) ? formatCalendarDate(value) : value
}

export function isWebUrl(value: string): boolean {
  return WEB_ADDRESS.test(value)
}

export function isExample(evidence: TiktokEvidence): boolean {
  const isMarkedAnnotation = evidence.origin === 'annotation' && evidence.example

  return evidence.origin === 'example' || isMarkedAnnotation
}
