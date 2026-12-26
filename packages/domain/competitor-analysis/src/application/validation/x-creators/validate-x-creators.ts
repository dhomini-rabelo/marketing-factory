import { FieldIssue } from '@domain/projects'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import {
  getXPostNumber,
  toXReferenceKey,
} from '@domain/competitor-analysis/application/utils/x-url'
import {
  checkItemsLimit,
  checkMaxLength,
  checkOption,
  checkTextField,
  validateFieldIssues,
} from '@domain/competitor-analysis/application/validation/field-issues'
import { checkXCreators } from '@domain/competitor-analysis/application/validation/x-creators/creators'
import {
  X_MAX_LENGTH,
  checkXDate,
  checkXNumber,
  checkXPostUrl,
} from '@domain/competitor-analysis/application/validation/x-fields'
import { checkXLimits } from '@domain/competitor-analysis/application/validation/x-limits'
import { checkXMetrics } from '@domain/competitor-analysis/application/validation/x-metrics'
import { checkXDateTime } from '@domain/competitor-analysis/application/validation/x-round'
import {
  checkXCollectionStatus,
  checkXSearch,
} from '@domain/competitor-analysis/application/validation/x-search'
import { checkXSignals } from '@domain/competitor-analysis/application/validation/x-signals'
import { checkXSummary } from '@domain/competitor-analysis/application/validation/x-summary'
import {
  XSignal,
  XSignalOrigin,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import {
  XCreatorsDocument,
  XVideoApproach,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

const EXPECTED_SEARCHES = 16
const MAX_SIGNALS = 72
const MAX_APPROACH_NOTES = 8
const MAX_OUT_OF_FILTER_POSTS = 5

type Document = XInput<XCreatorsDocument>

export function validateXCreators(input: { data: Document; topicsInUse: string[] }): void {
  const { data, topicsInUse } = input
  const videoUrls = data.creators.flatMap((creator) => creator.videos.map((video) => video.url))

  validateFieldIssues([
    checkXDateTime({ field: 'collectedAt', value: data.collectedAt }),
    ...checkXCollectionStatus({
      status: data.status,
      searches: data.searches,
      expectedSearches: EXPECTED_SEARCHES,
    }),
    ...checkSearches(data.searches),
    ...checkXCreators(data.creators),
    ...checkXSignals({
      signals: data.signals,
      allowedOrigins: [XSignalOrigin.CREATOR_VIDEO],
      topicsInUse,
      maxItems: MAX_SIGNALS,
      isKnownSource: makeSourceMatcher(videoUrls),
    }),
    ...checkXSummary({
      summary: data.summary,
      minItems: 0,
      knownKeys: new Set(videoUrls.map(toXReferenceKey)),
    }),
    ...checkApproachNotes(data.approachNotes),
    ...checkOutOfFilter(data.outOfFilter),
    ...checkXLimits(data.limits),
  ])
}

function makeSourceMatcher(videoUrls: string[]) {
  const videoNumbers = new Set(videoUrls.map(getXPostNumber))

  return (signal: XInput<XSignal>): boolean => videoNumbers.has(getXPostNumber(signal.sourceUrl))
}

function checkSearches(searches: Document['searches']): (FieldIssue | null)[] {
  return [
    checkItemsLimit({ field: 'searches', count: searches.length, maxItems: EXPECTED_SEARCHES }),
    ...searches.flatMap((search, index) => [
      ...checkXSearch({ field: `searches[${index}]`, search }),
      checkXNumber({ field: `searches[${index}].half`, value: search.half, min: 1, max: 2 }),
    ]),
  ]
}

function checkApproachNotes(notes: Document['approachNotes']): (FieldIssue | null)[] {
  return [
    checkItemsLimit({
      field: 'approachNotes',
      count: notes.length,
      maxItems: MAX_APPROACH_NOTES,
    }),
    ...notes.flatMap((note, index) => [
      checkOption({
        field: `approachNotes[${index}].approach`,
        value: note.approach,
        options: Object.values(XVideoApproach),
      }),
      checkTextField({
        field: `approachNotes[${index}].howItIsMade`,
        value: note.howItIsMade,
        maxLength: X_MAX_LENGTH.INTERPRETATION,
      }),
    ]),
  ]
}

function checkOutOfFilter(posts: Document['outOfFilter']): (FieldIssue | null)[] {
  return [
    checkItemsLimit({
      field: 'outOfFilter',
      count: posts.length,
      maxItems: MAX_OUT_OF_FILTER_POSTS,
    }),
    ...posts.flatMap((post, index) => {
      const field = `outOfFilter[${index}]`

      return [
        checkXPostUrl({ field: `${field}.url`, value: post.url }),
        checkXDate({ field: `${field}.publishedAt`, value: post.publishedAt }),
        checkMaxLength({
          field: `${field}.text`,
          value: post.text,
          maxLength: X_MAX_LENGTH.LONG_TEXT,
        }),
        checkTextField({
          field: `${field}.reason`,
          value: post.reason,
          maxLength: X_MAX_LENGTH.EVIDENCE,
        }),
        ...checkXMetrics({ field: `${field}.metrics`, metrics: post.metrics }),
      ]
    }),
  ]
}
