import { FieldErrorCode, FieldIssue } from '@domain/projects'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { getXPostNumber } from '@domain/competitor-analysis/application/utils/x-url'
import {
  checkItemsLimit,
  checkOption,
  checkOptionalText,
  checkRequiredWhen,
  checkTextField,
  checkUrl,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXDate,
  checkXDateOrder,
  checkXForbidden,
  checkXOptionalDate,
  checkXOptionalOption,
  checkXPostUrl,
  checkXReference,
  checkXTextList,
  checkXUnique,
} from '@domain/competitor-analysis/application/validation/x-fields'
import { checkXMetrics } from '@domain/competitor-analysis/application/validation/x-metrics'
import { checkXSearch } from '@domain/competitor-analysis/application/validation/x-search'
import {
  XBrandResponse,
  XBrandResponseAuthor,
  XBrandResponseStatus,
  XCompetitorDocument,
  XMentionSearchPurpose,
  XMentionStance,
  XSearchOutcome,
  XSpeaker,
  XSpeakerInterest,
  XSpeakerRelation,
  XSwitch,
  XSwitchStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const MAX_MENTIONS = 150
const MAX_MENTION_SEARCHES = 8
const MAX_RIVALS = 10
const MAX_SPEAKER_EVIDENCE_LENGTH = 160
const MAX_SWITCH_REASON_LENGTH = 160

type Document = XInput<XCompetitorDocument>
type Mention = Document['mentions'][number]
type SearchPeriod = Pick<
  Document['mentionSearches'][number],
  'query' | 'status' | 'resultsRead' | 'valid' | 'start' | 'end' | 'outcome'
>

export function checkXMentions(data: Document): (FieldIssue | null)[] {
  const eventIds = new Set(data.events.map((event) => event.id.trim()))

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
        ...checkMentionContent(field, mention),
        ...checkSpeaker(`${field}.speaker`, mention.speaker),
        ...checkSwitch(`${field}.switch`, mention.switch),
        ...checkBrandResponse(`${field}.brandResponse`, mention.brandResponse),
        mention.eventId === null
          ? null
          : checkXReference({
              field: `${field}.eventId`,
              isKnown: eventIds.has(mention.eventId.trim()),
            }),
      ]
    }),
  ]
}

export function checkXMentionSearches(data: Document): (FieldIssue | null)[] {
  const { mentionSearches, brandReplySearch } = data

  return [
    checkItemsLimit({
      field: 'mentionSearches',
      count: mentionSearches.length,
      maxItems: MAX_MENTION_SEARCHES,
    }),
    ...mentionSearches.flatMap((search, index) => [
      ...checkSearch(`mentionSearches[${index}]`, search),
      checkXOptionalOption({
        field: `mentionSearches[${index}].purpose`,
        value: search.purpose,
        options: Object.values(XMentionSearchPurpose),
      }),
    ]),
    ...(brandReplySearch ? checkSearch('brandReplySearch', brandReplySearch) : []),
    checkFailureReason(data, 'mentionSearches', mentionSearches),
    checkFailureReason(data, 'brandReplySearch', brandReplySearch ? [brandReplySearch] : []),
  ]
}

function checkMentionContent(field: string, mention: Mention): (FieldIssue | null)[] {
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
}

function checkSpeaker(field: string, speaker: XInput<XSpeaker> | null): (FieldIssue | null)[] {
  if (!speaker) {
    return []
  }

  return [
    checkOption({
      field: `${field}.interest`,
      value: speaker.interest,
      options: Object.values(XSpeakerInterest),
    }),
    checkOption({
      field: `${field}.relation`,
      value: speaker.relation,
      options: Object.values(XSpeakerRelation),
    }),
    checkRequiredWhen({
      field: `${field}.evidence`,
      value: speaker.evidence,
      isRequired: speaker.interest !== XSpeakerInterest.NONE_DECLARED,
    }),
    checkOptionalText({
      field: `${field}.evidence`,
      value: speaker.evidence,
      maxLength: MAX_SPEAKER_EVIDENCE_LENGTH,
    }),
  ]
}

function checkSwitch(field: string, change: XInput<XSwitch> | null): (FieldIssue | null)[] {
  if (!change) {
    return []
  }

  return [
    checkTextField({ field: `${field}.from`, value: change.from, maxLength: X_MAX_LENGTH.NAME }),
    checkOptionalText({ field: `${field}.to`, value: change.to, maxLength: X_MAX_LENGTH.NAME }),
    checkOptionalText({
      field: `${field}.reason`,
      value: change.reason,
      maxLength: MAX_SWITCH_REASON_LENGTH,
    }),
    checkOption({
      field: `${field}.status`,
      value: change.status,
      options: Object.values(XSwitchStatus),
    }),
  ]
}

function checkBrandResponse(
  field: string,
  response: XInput<XBrandResponse> | null,
): (FieldIssue | null)[] {
  if (!response) {
    return []
  }

  const isReplied = response.status === XBrandResponseStatus.REPLIED
  const requiredWhenReplied = { by: response.by, date: response.date, url: response.url }
  const repliedOnlyFields = {
    ...requiredWhenReplied,
    text: response.text,
    textPt: response.textPt,
  }

  return [
    checkOption({
      field: `${field}.status`,
      value: response.status,
      options: Object.values(XBrandResponseStatus),
    }),
    ...Object.entries(requiredWhenReplied).map(([key, value]) =>
      checkRequiredWhen({ field: `${field}.${key}`, value, isRequired: isReplied }),
    ),
    ...Object.entries(repliedOnlyFields).map(([key, value]) =>
      checkXForbidden({
        field: `${field}.${key}`,
        isForbidden: !isReplied && value !== null,
        options: ['null'],
      }),
    ),
    checkXOptionalOption({
      field: `${field}.by`,
      value: response.by,
      options: Object.values(XBrandResponseAuthor),
    }),
    checkXOptionalDate({ field: `${field}.date`, value: response.date }),
    checkResponseUrl(`${field}.url`, response.url),
    checkOptionalText({
      field: `${field}.text`,
      value: response.text,
      maxLength: X_MAX_LENGTH.QUOTE,
    }),
    checkOptionalText({
      field: `${field}.textPt`,
      value: response.textPt,
      maxLength: X_MAX_LENGTH.QUOTE,
    }),
  ]
}

function checkResponseUrl(field: string, value: string | null): FieldIssue | null {
  if (value === null) {
    return null
  }

  return (
    checkTextField({ field, value, maxLength: X_MAX_LENGTH.SHORT_LINK }) ??
    checkUrl({ field, value })
  )
}

function checkSearch(field: string, search: SearchPeriod): (FieldIssue | null)[] {
  return [
    ...checkXSearch({ field, search }),
    checkRequiredWhen({
      field: `${field}.start`,
      value: search.start,
      isRequired: search.end !== null,
    }),
    checkRequiredWhen({
      field: `${field}.end`,
      value: search.end,
      isRequired: search.start !== null,
    }),
    checkXOptionalDate({ field: `${field}.start`, value: search.start }),
    checkXOptionalDate({ field: `${field}.end`, value: search.end }),
    checkXDateOrder({ field: `${field}.end`, start: search.start, end: search.end }),
    checkXOptionalOption({
      field: `${field}.outcome`,
      value: search.outcome,
      options: Object.values(XSearchOutcome),
    }),
  ]
}

function checkFailureReason(
  data: Document,
  list: string,
  searches: { outcome: string | null }[],
): FieldIssue | null {
  const hasFailure = searches.some((search) => search.outcome === XSearchOutcome.OPERATOR_FAILED)
  const hasReason = data.limits.missing.some((missing) => missing.field.trim() === list)

  return hasFailure && !hasReason
    ? { field: 'limits.missing', code: FieldErrorCode.REQUIRED }
    : null
}
