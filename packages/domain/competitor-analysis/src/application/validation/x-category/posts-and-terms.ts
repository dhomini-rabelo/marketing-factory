import { FieldIssue } from '@domain/projects'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import {
  getXPostNumber,
  toXReferenceKey,
} from '@domain/competitor-analysis/application/utils/x-url'
import {
  checkItemsLimit,
  checkOption,
  checkOptionalText,
  checkTextField,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXDate,
  checkXPostUrl,
  checkXUnique,
} from '@domain/competitor-analysis/application/validation/x-fields'
import { checkXMetrics } from '@domain/competitor-analysis/application/validation/x-metrics'
import { checkXEvidenceUrls } from '@domain/competitor-analysis/application/validation/x-summary'
import { normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'
import {
  XOpening,
  XPostFormat,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import {
  XCategoryDocument,
  XContentLanguage,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

const MAX_POSTS = 40
const MAX_TERMS_PER_LANGUAGE = 15
const MAX_TERM_LENGTH = 60
const MAX_QUOTE_URLS = 3

type Document = XInput<XCategoryDocument>

export function checkXCategoryPosts(posts: Document['posts']): (FieldIssue | null)[] {
  return [
    checkItemsLimit({ field: 'posts', count: posts.length, maxItems: MAX_POSTS }),
    ...checkXUnique({
      keys: posts.map((post) => getXPostNumber(post.url)),
      toField: (index) => `posts[${index}].url`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_POST,
    }),
    ...posts.flatMap((post, index) => {
      const field = `posts[${index}]`

      return [
        checkXPostUrl({ field: `${field}.url`, value: post.url }),
        checkXDate({ field: `${field}.publishedAt`, value: post.publishedAt }),
        checkTextField({
          field: `${field}.text`,
          value: post.text,
          maxLength: X_MAX_LENGTH.INTERPRETATION,
        }),
        checkOptionalText({
          field: `${field}.textPt`,
          value: post.textPt,
          maxLength: X_MAX_LENGTH.INTERPRETATION,
        }),
        checkOptionalText({
          field: `${field}.language`,
          value: post.language,
          maxLength: X_MAX_LENGTH.NAME,
        }),
        checkOptionalText({
          field: `${field}.theme`,
          value: post.theme,
          maxLength: X_MAX_LENGTH.NAME,
        }),
        checkOption({
          field: `${field}.opening`,
          value: post.opening,
          options: Object.values(XOpening),
        }),
        checkOption({
          field: `${field}.format`,
          value: post.format,
          options: Object.values(XPostFormat),
        }),
        ...checkXMetrics({ field: `${field}.metrics`, metrics: post.metrics }),
      ]
    }),
  ]
}

export function checkXCategoryTerms(data: Document): (FieldIssue | null)[] {
  const { terms, posts, requests, signals } = data
  const knownKeys = new Set(
    [
      ...posts.map((post) => post.url),
      ...requests.map((request) => request.url),
      ...signals.map((signal) => signal.sourceUrl),
    ].map(toXReferenceKey),
  )

  return [
    ...Object.values(XContentLanguage).map((language) =>
      checkItemsLimit({
        field: 'terms',
        count: terms.filter((term) => term.language === language).length,
        maxItems: MAX_TERMS_PER_LANGUAGE,
      }),
    ),
    ...checkXUnique({
      keys: terms.map((term) => `${term.language}:${normalizeCompetitorName(term.term)}`),
      toField: (index) => `terms[${index}].term`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_NAME,
    }),
    ...terms.flatMap((term, index) => {
      const field = `terms[${index}]`

      return [
        checkTextField({
          field: `${field}.term`,
          value: term.term,
          maxLength: MAX_TERM_LENGTH,
        }),
        checkOption({
          field: `${field}.language`,
          value: term.language,
          options: Object.values(XContentLanguage),
        }),
        ...checkXEvidenceUrls({
          field: `${field}.quoteUrls`,
          urls: term.quoteUrls,
          maxItems: MAX_QUOTE_URLS,
          knownKeys,
        }),
      ]
    }),
  ]
}
