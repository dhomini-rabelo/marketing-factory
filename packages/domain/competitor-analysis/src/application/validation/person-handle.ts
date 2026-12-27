import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { FieldIssue } from '@domain/projects'

const PERSON_HANDLE_PATTERN = /@[\p{L}\p{N}_.]/u

export function checkPersonHandle(input: { field: string; value: string }): FieldIssue | null {
  if (!PERSON_HANDLE_PATTERN.test(input.value)) {
    return null
  }

  return { field: input.field, code: CompetitorAnalysisErrorCode.PERSON_HANDLE_NOT_ALLOWED }
}

export function checkPersonHandlesInReasons(
  notMeasured: Record<string, string>,
): (FieldIssue | null)[] {
  return Object.entries(notMeasured).map(([field, reason]) =>
    checkPersonHandle({ field: `notMeasured.${field}`, value: reason }),
  )
}
