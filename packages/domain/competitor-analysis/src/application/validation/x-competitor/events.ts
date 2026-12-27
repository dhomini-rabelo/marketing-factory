import { FieldIssue } from '@domain/projects'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { toXReferenceKey } from '@domain/competitor-analysis/application/utils/x-url'
import {
  checkItemsLimit,
  checkOption,
  checkTextField,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXDate,
  checkXDateWindow,
  checkXUnique,
} from '@domain/competitor-analysis/application/validation/x-fields'
import { checkXEvidenceUrls } from '@domain/competitor-analysis/application/validation/x-summary'
import {
  XCompetitorDocument,
  XEventKind,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const MAX_EVENTS = 12
const MAX_EVENT_EVIDENCE_URLS = 6
const MAX_EVENT_TITLE_LENGTH = 160

type Document = XInput<XCompetitorDocument>

export function checkXEvents(data: Document): (FieldIssue | null)[] {
  const knownKeys = listEventEvidenceKeys(data)

  return [
    checkItemsLimit({ field: 'events', count: data.events.length, maxItems: MAX_EVENTS }),
    ...checkXUnique({
      keys: data.events.map((event) => event.id.trim()),
      toField: (index) => `events[${index}].id`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_NAME,
    }),
    ...data.events.flatMap((event, index) => {
      const field = `events[${index}]`

      return [
        checkTextField({
          field: `${field}.id`,
          value: event.id,
          maxLength: X_MAX_LENGTH.SIGNAL_ID,
        }),
        checkOption({
          field: `${field}.kind`,
          value: event.kind,
          options: Object.values(XEventKind),
        }),
        checkXDate({ field: `${field}.date`, value: event.date }) ??
          checkXDateWindow({
            field: `${field}.date`,
            value: event.date,
            start: data.period.start,
            end: data.period.end,
          }),
        checkTextField({
          field: `${field}.title`,
          value: event.title,
          maxLength: MAX_EVENT_TITLE_LENGTH,
        }),
        ...checkXEvidenceUrls({
          field: `${field}.evidenceUrls`,
          urls: event.evidenceUrls,
          maxItems: MAX_EVENT_EVIDENCE_URLS,
          maxUrlLength: X_MAX_LENGTH.SHORT_LINK,
          knownKeys,
        }),
      ]
    }),
  ]
}

function listEventEvidenceKeys(data: Document): Set<string> {
  const urls = [
    ...data.posts.map((post) => post.url),
    ...data.representatives.flatMap((representative) =>
      representative.posts.map((post) => post.url),
    ),
    ...data.mentions.map((mention) => mention.url),
  ]

  return new Set(urls.map(toXReferenceKey))
}
