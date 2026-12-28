const LIMIT_REASON = 'limite atingido'
const NOT_COLLECTED_PREFIX = /^não coletado:\s*/i

export function describeAbsence(reason: string): string {
  if (reason.toLowerCase().startsWith(LIMIT_REASON)) return `não pesquisado: ${reason}`

  return reason.replace(NOT_COLLECTED_PREFIX, '')
}
