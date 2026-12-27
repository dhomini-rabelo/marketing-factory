import { type XRound, XStageStatus, XTool } from '@/api/models/x'
import type { XLimits } from '@/api/models/x-competitor'

type XSearchMade = {
  terms: string[]
  resultsRead: number
}

export type XMissingReasonInput = {
  field: string
  stage?: XStageStatus | null
  limits?: XLimits | null
  search?: XSearchMade | null
  isOldSample?: boolean
}

export function isXOldSample(round: Pick<XRound, 'tool'>): boolean {
  return round.tool === XTool.CLAUDE_CODE
}

export function explainXMissing(input: XMissingReasonInput): string {
  const { field, stage, limits, search, isOldSample } = input

  if (isOldSample) {
    return 'não fazia parte desta leitura'
  }

  if (stage === XStageStatus.NOT_STARTED) {
    return 'Ainda não coletado'
  }

  if (stage === XStageStatus.INTERRUPTED) {
    return 'A leitura parou antes do fim'
  }

  const missing = limits?.missing.find((item) => item.field === field)

  if (missing) {
    return missing.reason
  }

  if (search) {
    return `Nada encontrado. Termos: ${search.terms.join(', ')}. Resultados lidos: ${search.resultsRead}`
  }

  return 'A coleta não anotou o motivo'
}

export function explainXNotCalculated(
  field: string,
  stage: XStageStatus,
  limits: XLimits,
  lacking: string,
): string {
  const hasRecordedReason =
    stage !== XStageStatus.DONE || limits.missing.some((item) => item.field === field)

  return hasRecordedReason ? explainXMissing({ field, stage, limits }) : lacking
}

export function hasXGap(field: string, stage: XStageStatus, limits: XLimits): boolean {
  return (
    stage === XStageStatus.INTERRUPTED || limits.missing.some((item) => item.field === field)
  )
}
