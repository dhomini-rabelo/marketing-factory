import { FieldIssue } from '@domain/projects'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { toXReferenceKey } from '@domain/competitor-analysis/application/utils/x-url'
import {
  checkItemsLimit,
  checkOptionalText,
  checkTextField,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXLink,
  checkXMinItems,
  checkXReference,
} from '@domain/competitor-analysis/application/validation/x-fields'
import type { XSummaryItem } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const MAX_SUMMARY_ITEMS = 5
const MAX_EVIDENCE_URLS = 5

export function checkXEvidenceUrls(input: {
  field: string
  urls: string[]
  maxItems: number
  maxUrlLength?: number
  knownKeys: Set<string>
}): (FieldIssue | null)[] {
  const { field, urls, maxItems, maxUrlLength = X_MAX_LENGTH.LINK, knownKeys } = input

  return [
    checkXMinItems({ field, count: urls.length, minItems: 1 }),
    checkItemsLimit({ field, count: urls.length, maxItems }),
    ...urls.map((url, index) => {
      const urlField = `${field}[${index}]`

      return (
        checkTextField({ field: urlField, value: url, maxLength: maxUrlLength }) ??
        checkXLink({ field: urlField, value: url }) ??
        checkXReference({ field: urlField, isKnown: knownKeys.has(toXReferenceKey(url)) })
      )
    }),
  ]
}

export function checkXSummary(input: {
  summary: XInput<XSummaryItem>[]
  minItems: number
  knownKeys: Set<string>
}): (FieldIssue | null)[] {
  const { summary, minItems, knownKeys } = input

  return [
    checkXMinItems({ field: 'summary', count: summary.length, minItems }),
    checkItemsLimit({ field: 'summary', count: summary.length, maxItems: MAX_SUMMARY_ITEMS }),
    ...summary.flatMap((item, index) => [
      checkTextField({
        field: `summary[${index}].claim`,
        value: item.claim,
        maxLength: X_MAX_LENGTH.INTERPRETATION,
      }),
      checkOptionalText({
        field: `summary[${index}].useForUs`,
        value: item.useForUs,
        maxLength: X_MAX_LENGTH.INTERPRETATION,
      }),
      ...checkXEvidenceUrls({
        field: `summary[${index}].evidenceUrls`,
        urls: item.evidenceUrls,
        maxItems: MAX_EVIDENCE_URLS,
        knownKeys,
      }),
    ]),
  ]
}
