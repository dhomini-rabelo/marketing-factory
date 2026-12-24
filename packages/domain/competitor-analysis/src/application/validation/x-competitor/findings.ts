import { FieldIssue } from '@domain/projects'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { getXPostNumber, toXReferenceKey } from '@domain/competitor-analysis/application/utils/x-url'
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
  checkXTextList,
  checkXUnique,
} from '@domain/competitor-analysis/application/validation/x-fields'
import { checkXMetrics } from '@domain/competitor-analysis/application/validation/x-metrics'
import { checkXSearch } from '@domain/competitor-analysis/application/validation/x-search'
import {
  checkXEvidenceUrls,
  checkXSummary,
} from '@domain/competitor-analysis/application/validation/x-summary'
import {
  XCollectionStatus,
  XCompetitorDocument,
  XMentionStance,
  XProfileStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const MAX_MENTIONS = 60
const MAX_MENTION_SEARCHES = 3
const MAX_RIVALS = 10
const MAX_POSITIONING_EVIDENCE_URLS = 3
const MIN_COMPLETE_SUMMARY_ITEMS = 3

type Document = XInput<XCompetitorDocument>

export function checkXMentions(data: Document): (FieldIssue | null)[] {
  return [
    checkItemsLimit({ field: 'mentions', count: data.mentions.length, maxItems: MAX_MENTIONS }),
    ...checkXUnique({
      keys: data.mentions.map((mention) => getXPostNumber(mention.url)),
      toField: (index) => `mentions[${index}].url`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_POST,
    }),
    ...data.mentions.flatMap((mention, index) => {
      const field = `mentions[${index}]`

      return [
        checkXPostUrl({ field: `${field}.url`, value: mention.url }),
        checkXDate({ field: `${field}.publishedAt`, value: mention.publishedAt }),
        checkTextField({
          field: `${field}.text`,
          value: mention.text,
          maxLength: X_MAX_LENGTH.LONG_TEXT,
        }),
        checkOptionalText({
          field: `${field}.textPt`,
          value: mention.textPt,
          maxLength: X_MAX_LENGTH.LONG_TEXT,
        }),
        checkOptionalText({
          field: `${field}.language`,
          value: mention.language,
          maxLength: X_MAX_LENGTH.NAME,
        }),
        checkOption({
          field: `${field}.stance`,
          value: mention.stance,
          options: Object.values(XMentionStance),
        }),
        ...checkXTextList({
          field: `${field}.rivals`,
          values: mention.rivals,
          maxItems: MAX_RIVALS,
        }),
        ...checkXMetrics({ field: `${field}.metrics`, metrics: mention.metrics }),
      ]
    }),
    checkItemsLimit({
      field: 'mentionSearches',
      count: data.mentionSearches.length,
      maxItems: MAX_MENTION_SEARCHES,
    }),
    ...data.mentionSearches.flatMap((search, index) =>
      checkXSearch({ field: `mentionSearches[${index}]`, search }),
    ),
  ]
}

export function checkXNarrative(data: Document): (FieldIssue | null)[] {
  const knownKeys = listEvidenceKeys(data)
  const hasFullSummary =
    data.status === XCollectionStatus.COMPLETE && data.profile.status === XProfileStatus.FOUND

  return [
    ...Object.entries(data.positioning).flatMap(([key, claim]) => {
      if (!claim) {
        return []
      }

      return [
        checkTextField({
          field: `positioning.${key}.text`,
          value: claim.text,
          maxLength: X_MAX_LENGTH.INTERPRETATION,
        }),
        ...checkXEvidenceUrls({
          field: `positioning.${key}.evidenceUrls`,
          urls: claim.evidenceUrls,
          maxItems: MAX_POSITIONING_EVIDENCE_URLS,
          knownKeys,
        }),
      ]
    }),
    ...checkXSummary({
      summary: data.summary,
      minItems: hasFullSummary ? MIN_COMPLETE_SUMMARY_ITEMS : 0,
      knownKeys,
    }),
  ]
}

function listEvidenceKeys(data: Document): Set<string> {
  const urls = [
    ...data.posts.map((post) => post.url),
    ...data.representatives.flatMap((representative) =>
      representative.posts.map((post) => post.url),
    ),
    ...data.mentions.map((mention) => mention.url),
    ...(data.profile.url === null ? [] : [data.profile.url]),
  ]

  return new Set(urls.map(toXReferenceKey))
}
