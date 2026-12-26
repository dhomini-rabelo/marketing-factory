import { describeMissing } from '@/pages/channel/tiktok/utils/round-values'

const LIMIT_REASON = 'limite atingido'

export function describeAbsence(reason: string): string {
  if (reason.toLowerCase().startsWith(LIMIT_REASON)) return `não pesquisado: ${reason}`

  return describeMissing({ missing: reason })
}
