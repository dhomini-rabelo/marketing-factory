import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { FieldErrorCode, FieldIssue } from '@domain/projects'

export type MeasuredFieldsWithReasons = {
  fields: Record<string, unknown>
  notMeasured: Record<string, string>
}

export function checkMissingReasons({ fields, notMeasured }: MeasuredFieldsWithReasons): FieldIssue[] {
  return Object.entries(fields)
    .filter(([field, value]) => {
      const hasReason = Boolean(notMeasured[field]?.trim())

      return value === null && !hasReason
    })
    .map(([field]) => ({ field, code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON }))
}

export function checkReasonsOfMeasuredFields({
  fields,
  notMeasured,
}: MeasuredFieldsWithReasons): FieldIssue[] {
  const values = new Map(Object.entries(fields))

  return Object.keys(notMeasured)
    .filter((field) => (values.get(field) ?? null) !== null)
    .map((field) => ({ field, code: CompetitorAnalysisErrorCode.REASON_FOR_MEASURED_FIELD }))
}

export function checkReasonsOfUnknownFields({
  fields,
  notMeasured,
}: MeasuredFieldsWithReasons): FieldIssue[] {
  const knownFields = Object.keys(fields)

  return Object.keys(notMeasured)
    .filter((field) => !knownFields.includes(field))
    .map((field) => ({
      field: `notMeasured.${field}`,
      code: FieldErrorCode.INVALID_OPTION,
      variables: knownFields,
    }))
}
