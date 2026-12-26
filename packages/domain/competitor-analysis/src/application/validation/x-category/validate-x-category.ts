import { FieldIssue } from '@domain/projects'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { getXPostNumber } from '@domain/competitor-analysis/application/utils/x-url'
import {
  checkItemsLimit,
  checkOption,
  checkOptionalText,
  checkTextField,
  validateFieldIssues,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXDate,
  checkXDateWindow,
  checkXPostUrl,
  checkXUnique,
} from '@domain/competitor-analysis/application/validation/x-fields'
import {
  checkXCategoryPosts,
  checkXCategoryTerms,
} from '@domain/competitor-analysis/application/validation/x-category/posts-and-terms'
import { checkXLimits } from '@domain/competitor-analysis/application/validation/x-limits'
import { checkXMetrics } from '@domain/competitor-analysis/application/validation/x-metrics'
import {
  checkXDateTime,
  isXDate,
} from '@domain/competitor-analysis/application/validation/x-round'
import {
  checkXCollectionStatus,
  checkXSearch,
} from '@domain/competitor-analysis/application/validation/x-search'
import { checkXSignals } from '@domain/competitor-analysis/application/validation/x-signals'
import { XSignalOrigin } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import {
  XCategoryDocument,
  XCategorySearchKind,
  XContentLanguage,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

const EXPECTED_SEARCHES = 8
const MAX_SIGNALS = 120
const MAX_REQUESTS = 40
const REQUEST_WINDOW_DAYS = 30
const ISO_DATE_LENGTH = 10
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000

type Document = XInput<XCategoryDocument>

export function validateXCategory(input: { data: Document; topicsInUse: string[] }): void {
  const { data, topicsInUse } = input

  validateFieldIssues([
    checkXDateTime({ field: 'collectedAt', value: data.collectedAt }),
    ...checkXCollectionStatus({
      status: data.status,
      searches: data.searches,
      expectedSearches: EXPECTED_SEARCHES,
    }),
    ...checkSearches(data.searches),
    ...checkXSignals({
      signals: data.signals,
      allowedOrigins: [XSignalOrigin.CATEGORY],
      topicsInUse,
      maxItems: MAX_SIGNALS,
      isKnownSource: () => true,
    }),
    ...checkXCategoryPosts(data.posts),
    ...checkRequests(data),
    ...checkXCategoryTerms(data),
    ...checkXLimits(data.limits),
  ])
}

function checkSearches(searches: Document['searches']): (FieldIssue | null)[] {
  return [
    checkItemsLimit({ field: 'searches', count: searches.length, maxItems: EXPECTED_SEARCHES }),
    ...searches.flatMap((search, index) => [
      ...checkXSearch({ field: `searches[${index}]`, search }),
      checkOption({
        field: `searches[${index}].kind`,
        value: search.kind,
        options: Object.values(XCategorySearchKind),
      }),
      checkOption({
        field: `searches[${index}].language`,
        value: search.language,
        options: Object.values(XContentLanguage),
      }),
    ]),
  ]
}

function checkRequests(data: Document): (FieldIssue | null)[] {
  const { requests } = data
  const window = buildRequestWindow(data.collectedAt)

  return [
    checkItemsLimit({ field: 'requests', count: requests.length, maxItems: MAX_REQUESTS }),
    ...checkXUnique({
      keys: requests.map((request) => getXPostNumber(request.url)),
      toField: (index) => `requests[${index}].url`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_POST,
    }),
    ...requests.flatMap((request, index) => {
      const field = `requests[${index}]`

      return [
        checkXPostUrl({ field: `${field}.url`, value: request.url }),
        checkXDate({ field: `${field}.publishedAt`, value: request.publishedAt }),
        checkXDateWindow({
          field: `${field}.publishedAt`,
          value: request.publishedAt,
          ...window,
        }),
        checkTextField({
          field: `${field}.text`,
          value: request.text,
          maxLength: X_MAX_LENGTH.LONG_TEXT,
        }),
        checkOptionalText({
          field: `${field}.textPt`,
          value: request.textPt,
          maxLength: X_MAX_LENGTH.LONG_TEXT,
        }),
        checkOptionalText({
          field: `${field}.language`,
          value: request.language,
          maxLength: X_MAX_LENGTH.NAME,
        }),
        checkTextField({
          field: `${field}.need`,
          value: request.need,
          maxLength: X_MAX_LENGTH.EVIDENCE,
        }),
        ...checkXMetrics({ field: `${field}.metrics`, metrics: request.metrics }),
      ]
    }),
  ]
}

function buildRequestWindow(collectedAt: string) {
  const end = collectedAt.slice(0, ISO_DATE_LENGTH)

  if (!isXDate(end)) {
    return { start: null, end: null }
  }

  const start = new Date(Date.parse(end) - REQUEST_WINDOW_DAYS * DAY_IN_MILLISECONDS)

  return { start: start.toISOString().slice(0, ISO_DATE_LENGTH), end }
}
