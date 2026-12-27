import { FieldIssue } from '@domain/projects'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { normalizeXSignalTopic } from '@domain/competitor-analysis/application/utils/list-x-signal-topics'
import {
  checkItemsLimit,
  checkOption,
  checkOptionalText,
  checkTextField,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXForbidden,
  checkXLabel,
  checkXOptionalDate,
  checkXPostUrl,
  checkXReference,
  checkXUnique,
} from '@domain/competitor-analysis/application/validation/x-fields'
import {
  XSignal,
  XSignalKind,
  XSignalOrigin,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

export const X_ROUND_MAX_SIGNAL_TOPICS = 15

export function checkXSignals(input: {
  signals: XInput<XSignal>[]
  allowedOrigins: XSignalOrigin[]
  topicsInUse: string[]
  maxItems: number
  isKnownSource: (signal: XInput<XSignal>) => boolean
}): (FieldIssue | null)[] {
  const { signals, allowedOrigins, topicsInUse, maxItems, isKnownSource } = input

  return [
    checkItemsLimit({ field: 'signals', count: signals.length, maxItems }),
    ...checkXUnique({
      keys: signals.map((signal) => signal.id.trim()),
      toField: (index) => `signals[${index}].id`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_NAME,
    }),
    ...signals.flatMap((signal, index) =>
      checkSignal({ field: `signals[${index}]`, signal, allowedOrigins, isKnownSource }),
    ),
    ...checkTopics(signals, topicsInUse),
  ]
}

function checkSignal(input: {
  field: string
  signal: XInput<XSignal>
  allowedOrigins: string[]
  isKnownSource: (signal: XInput<XSignal>) => boolean
}): (FieldIssue | null)[] {
  const { field, signal, allowedOrigins, isKnownSource } = input
  const originIssue = checkOption({
    field: `${field}.origin`,
    value: signal.origin,
    options: allowedOrigins,
  })
  const sourceUrlIssue = checkXPostUrl({ field: `${field}.sourceUrl`, value: signal.sourceUrl })

  return [
    checkTextField({ field: `${field}.id`, value: signal.id, maxLength: X_MAX_LENGTH.SIGNAL_ID }),
    originIssue,
    checkOption({
      field: `${field}.kind`,
      value: signal.kind,
      options: Object.values(XSignalKind),
    }),
    checkXLabel({ field: `${field}.topic`, value: signal.topic }),
    checkTextField({ field: `${field}.quote`, value: signal.quote, maxLength: X_MAX_LENGTH.QUOTE }),
    checkOptionalText({
      field: `${field}.quotePt`,
      value: signal.quotePt,
      maxLength: X_MAX_LENGTH.QUOTE,
    }),
    checkOptionalText({
      field: `${field}.language`,
      value: signal.language,
      maxLength: X_MAX_LENGTH.NAME,
    }),
    checkXOptionalDate({ field: `${field}.date`, value: signal.date }),
    sourceUrlIssue,
    originIssue || sourceUrlIssue
      ? null
      : checkXReference({ field: `${field}.sourceUrl`, isKnown: isKnownSource(signal) }),
    signal.itemUrl === null
      ? null
      : checkXPostUrl({
          field: `${field}.itemUrl`,
          value: signal.itemUrl,
          maxLength: X_MAX_LENGTH.SHORT_LINK,
        }),
    checkXForbidden({
      field: `${field}.brandReplied`,
      isForbidden: signal.brandReplied !== null && signal.origin !== XSignalOrigin.REPLY,
      options: ['null'],
    }),
  ]
}

function checkTopics(signals: XInput<XSignal>[], topicsInUse: string[]): (FieldIssue | null)[] {
  const topics = new Set(topicsInUse.map(normalizeXSignalTopic))

  return signals.map((signal, index) => {
    const topic = normalizeXSignalTopic(signal.topic)

    if (!topic || topics.has(topic)) {
      return null
    }

    if (topics.size < X_ROUND_MAX_SIGNAL_TOPICS) {
      topics.add(topic)
      return null
    }

    return {
      field: `signals[${index}].topic`,
      code: CompetitorAnalysisErrorCode.TOO_MANY_ITEMS,
      variables: [String(X_ROUND_MAX_SIGNAL_TOPICS)],
    }
  })
}
