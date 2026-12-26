import { FieldErrorCode, FieldIssue } from '@domain/projects'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { getXPostNumber } from '@domain/competitor-analysis/application/utils/x-url'
import {
  checkItemsLimit,
  checkOption,
  checkTextField,
  checkUrl,
} from '@domain/competitor-analysis/application/validation/field-issues'
import { isXDate } from '@domain/competitor-analysis/application/validation/x-round'

export const X_MAX_LENGTH = {
  SIGNAL_ID: 20,
  SHORT_LINK: 120,
  NAME: 120,
  SHORT_TEXT: 200,
  QUOTE: 280,
  EVIDENCE: 300,
  INTERPRETATION: 400,
  LINK: 500,
  LONG_TEXT: 600,
  CLOSED_POST_TEXT: 1000,
  OPENED_POST_TEXT: 2500,
} as const

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/
const LONE_SURROGATE_PATTERN = /\p{Surrogate}/u

export function checkXLabel(input: { field: string; value: string }): FieldIssue | null {
  const textIssue = checkTextField({ ...input, maxLength: X_MAX_LENGTH.NAME })

  if (textIssue || !LONE_SURROGATE_PATTERN.test(input.value)) {
    return textIssue
  }

  return { field: input.field, code: CompetitorAnalysisErrorCode.INVALID_TEXT }
}

export function checkXOptionalOption(input: {
  field: string
  value: string | null
  options: string[]
}): FieldIssue | null {
  if (input.value === null) {
    return null
  }

  return checkOption({ field: input.field, value: input.value, options: input.options })
}

export function checkXNumber(input: {
  field: string
  value: number | null
  min?: number
  max?: number
}): FieldIssue | null {
  const { field, value, min = 0, max = Number.MAX_SAFE_INTEGER } = input

  if (value === null || (Number.isInteger(value) && value >= min && value <= max)) {
    return null
  }

  return { field, code: CompetitorAnalysisErrorCode.INVALID_NUMBER }
}

export function checkXDate(input: { field: string; value: string }): FieldIssue | null {
  if (input.value.trim().length === 0) {
    return { field: input.field, code: FieldErrorCode.REQUIRED }
  }

  return isXDate(input.value) ? null : toInvalidDate(input.field)
}

export function checkXOptionalDate(input: {
  field: string
  value: string | null
}): FieldIssue | null {
  if (input.value === null) {
    return null
  }

  return checkXDate({ field: input.field, value: input.value })
}

export function checkXMonth(input: { field: string; value: string | null }): FieldIssue | null {
  if (input.value === null || MONTH_PATTERN.test(input.value)) {
    return null
  }

  return toInvalidDate(input.field)
}

export function checkXDateOrder(input: {
  field: string
  start: string | null
  end: string | null
}): FieldIssue | null {
  const { field, start, end } = input

  if (start === null || end === null || !isXDate(start) || !isXDate(end) || start <= end) {
    return null
  }

  return toInvalidDate(field)
}

export function checkXDateWindow(input: {
  field: string
  value: string
  start: string | null
  end: string | null
}): FieldIssue | null {
  const { field, value, start, end } = input

  if (start === null || end === null || ![value, start, end].every(isXDate)) {
    return null
  }

  return value >= start && value <= end ? null : toInvalidDate(field)
}

export function checkXLink(input: { field: string; value: string }): FieldIssue | null {
  return checkTextField({ ...input, maxLength: X_MAX_LENGTH.LINK }) ?? checkUrl(input)
}

export function checkXOptionalLink(input: {
  field: string
  value: string | null
}): FieldIssue | null {
  if (input.value === null) {
    return null
  }

  return checkXLink({ field: input.field, value: input.value })
}

export function checkXPostUrl(input: {
  field: string
  value: string
  maxLength?: number
}): FieldIssue | null {
  const { maxLength = X_MAX_LENGTH.LINK } = input
  const lengthIssue = checkTextField({ ...input, maxLength })

  if (lengthIssue || getXPostNumber(input.value)) {
    return lengthIssue
  }

  return { field: input.field, code: CompetitorAnalysisErrorCode.INVALID_POST_URL }
}

export function checkXPresent(input: { field: string; value: unknown }): FieldIssue | null {
  return input.value === null ? { field: input.field, code: FieldErrorCode.REQUIRED } : null
}

export function checkXForbidden(input: {
  field: string
  isForbidden: boolean
  options: string[]
}): FieldIssue | null {
  if (!input.isForbidden) {
    return null
  }

  return { field: input.field, code: FieldErrorCode.INVALID_OPTION, variables: input.options }
}

export function checkXReference(input: { field: string; isKnown: boolean }): FieldIssue | null {
  return input.isKnown
    ? null
    : { field: input.field, code: CompetitorAnalysisErrorCode.UNKNOWN_REFERENCE }
}

export function checkXMinItems(input: {
  field: string
  count: number
  minItems: number
}): FieldIssue | null {
  return input.count < input.minItems
    ? { field: input.field, code: FieldErrorCode.REQUIRED }
    : null
}

export function checkXTextList(input: {
  field: string
  values: string[]
  maxItems: number
  maxLength?: number
}): (FieldIssue | null)[] {
  const { field, values, maxItems, maxLength = X_MAX_LENGTH.NAME } = input

  return [
    checkItemsLimit({ field, count: values.length, maxItems }),
    ...values.map((value, index) =>
      checkTextField({ field: `${field}[${index}]`, value, maxLength }),
    ),
  ]
}

export function checkXUnique(input: {
  keys: (string | null)[]
  toField: (index: number) => string
  code: CompetitorAnalysisErrorCode
}): (FieldIssue | null)[] {
  const seenKeys = new Set<string>()

  return input.keys.map((key, index) => {
    if (!key) {
      return null
    }

    if (seenKeys.has(key)) {
      return { field: input.toField(index), code: input.code }
    }

    seenKeys.add(key)

    return null
  })
}

function toInvalidDate(field: string): FieldIssue {
  return { field, code: CompetitorAnalysisErrorCode.INVALID_DATE }
}
