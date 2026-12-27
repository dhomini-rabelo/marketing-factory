import {
  XIndicator,
  XIndicatorUnit,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'
import {
  makeXIndicator,
  measureXShare,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-measure'
import {
  XValueLabels,
  normalizeXValue,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-value-labels'
import {
  XSignal,
  XSignalKind,
  XSignalOrigin,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

export function buildXSignalIndicators(input: {
  prefix: string
  signals: XSignal[]
  topics: XValueLabels
  kinds: XSignalKind[]
  withReplyRate?: boolean
  wasRead?: boolean
}): XIndicator[] {
  const { prefix, signals, wasRead = true } = input
  const count = (key: string, matching: XSignal[]) =>
    makeXIndicator({
      key: `${prefix}/signals/${key}/count`,
      unit: XIndicatorUnit.COUNT,
      measure: { value: wasRead ? matching.length : null, sample: signals.length },
    })
  const topics = [...input.topics].map(([normalized, label]) => ({
    path: `topic/${encodeURIComponent(label)}`,
    replyPath: encodeURIComponent(label),
    matching: signals.filter((signal) => normalizeXValue(signal.topic) === normalized),
  }))

  return [
    ...topics.flatMap((topic) => [
      count(topic.path, topic.matching),
      makeXIndicator({
        key: `${prefix}/signals/${topic.path}/share`,
        unit: XIndicatorUnit.PERCENT,
        measure: measureXShare(topic.matching.length, signals.length),
      }),
    ]),
    ...input.kinds.map((kind) =>
      count(
        `kind/${kind}`,
        signals.filter((signal) => signal.kind === kind),
      ),
    ),
    ...(input.withReplyRate
      ? [
          buildReplyRate(`${prefix}/signals/replyRate`, signals),
          ...topics.map((topic) =>
            buildReplyRate(`${prefix}/signals/replyRate/${topic.replyPath}`, topic.matching),
          ),
        ]
      : []),
  ]
}

function buildReplyRate(key: string, signals: XSignal[]): XIndicator {
  const known = signals.filter(
    (signal) => signal.origin === XSignalOrigin.REPLY && signal.brandReplied !== null,
  )
  const replied = known.filter((signal) => signal.brandReplied)

  return makeXIndicator({
    key,
    unit: XIndicatorUnit.PERCENT,
    measure: measureXShare(replied.length, known.length),
  })
}
