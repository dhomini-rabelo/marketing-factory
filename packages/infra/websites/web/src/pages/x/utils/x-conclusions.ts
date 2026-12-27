import type { XConclusion } from '@/api/models/x-round-document'
import { X_CERTAINTY_LABELS } from '@/pages/x/utils/x-labels'

export const X_UNCHAPTERED_NOTE =
  'As conclusões desta síntese não dizem de que capítulo são.'

export function describeXCertainty(conclusion: XConclusion): string | null {
  if (conclusion.certainty === null) {
    return null
  }

  return `Certeza ${X_CERTAINTY_LABELS[conclusion.certainty]}. ${conclusion.certaintyReason ?? ''}`
}

export function areXConclusionsUnchaptered(conclusions: XConclusion[]): boolean {
  return (
    conclusions.length > 0 && conclusions.every((conclusion) => conclusion.chapter === null)
  )
}
