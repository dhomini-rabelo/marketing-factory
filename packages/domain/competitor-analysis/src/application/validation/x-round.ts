import { FieldErrorCode, FieldIssue } from '@domain/projects'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import {
  checkOption,
  checkOptionalText,
  validateFieldIssues,
} from '@domain/competitor-analysis/application/validation/field-issues'
import { XTool } from '@domain/competitor-analysis/enterprise/entities/x-round'

export const X_ROUND_NOTE_MAX_LENGTH = 600

const DATE_PATTERN = /^[1-9]\d{3}-\d{2}-\d{2}$/
const DATE_TIME_PATTERN =
  /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d)$/

export function isXDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false
  }

  const timestamp = Date.parse(`${value}T00:00:00Z`)

  return !Number.isNaN(timestamp) && new Date(timestamp).toISOString().startsWith(value)
}

export function isXDateTime(value: string): boolean {
  const match = DATE_TIME_PATTERN.exec(value)

  return match !== null && isXDate(match[1])
}

export function checkXDateTime(input: { field: string; value: string }): FieldIssue | null {
  if (input.value.trim().length === 0) {
    return { field: input.field, code: FieldErrorCode.REQUIRED }
  }

  if (!isXDateTime(input.value)) {
    return { field: input.field, code: CompetitorAnalysisErrorCode.INVALID_DATE }
  }

  return null
}

export function validateXRound(input: {
  tool: string
  startedAt: string
  note: string | null
}): void {
  validateFieldIssues([
    checkOption({ field: 'tool', value: input.tool, options: Object.values(XTool) }),
    checkXDateTime({ field: 'startedAt', value: input.startedAt }),
    checkOptionalText({ field: 'note', value: input.note, maxLength: X_ROUND_NOTE_MAX_LENGTH }),
  ])
}
