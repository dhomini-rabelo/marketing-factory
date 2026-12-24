import { XSignalOrigin, type XSignal } from '@/api/models/x-competitor'
import type { XIndicator } from '@/api/models/x-indicators'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { X_SIGNAL_KIND_LABELS } from '@/pages/x/utils/x-labels'

export type XSignalTopic = {
  label: string
  signals: XSignal[]
}

type XTopicKeys = {
  count: string
  replyRate: string
}

const COUNT_SUFFIX = '/count'

const ORIGIN_NOUNS: Record<XSignalOrigin, [string, string]> = {
  [XSignalOrigin.REPLY]: ['resposta', 'respostas'],
  [XSignalOrigin.MENTION]: ['menção', 'menções'],
  [XSignalOrigin.CATEGORY]: ['pedido da categoria', 'pedidos da categoria'],
  [XSignalOrigin.CREATOR_VIDEO]: ['vídeo de criador', 'vídeos de criador'],
}

export function groupXSignalTopics(signals: XSignal[]): XSignalTopic[] {
  const topics = new Map<string, XSignalTopic>()

  for (const signal of signals) {
    const normalized = normalizeTopic(signal.topic)
    const topic = topics.get(normalized) ?? { label: signal.topic.trim(), signals: [] }
    topics.set(normalized, { ...topic, signals: [...topic.signals, signal] })
  }

  return [...topics.values()]
    .map((topic) => ({ ...topic, signals: sortByNewest(topic.signals) }))
    .sort(
      (first, second) =>
        second.signals.length - first.signals.length ||
        first.label.localeCompare(second.label, 'pt-BR'),
    )
}

export function findXTopicKeys(
  competitorName: string,
  label: string,
  indicators: XIndicator[],
): XTopicKeys {
  const prefix = buildXCompetitorKey(competitorName, 'signals/topic/')
  const segments = indicators
    .filter(({ key }) => key.startsWith(prefix) && key.endsWith(COUNT_SUFFIX))
    .map(({ key }) => key.slice(prefix.length, -COUNT_SUFFIX.length))
  const segment =
    segments.find((item) => normalizeTopic(decodeURIComponent(item)) === normalizeTopic(label)) ??
    encodeURIComponent(label)

  return {
    count: `${prefix}${segment}${COUNT_SUFFIX}`,
    replyRate: buildXCompetitorKey(competitorName, `signals/replyRate/${segment}`),
  }
}

export function listXSignalKinds(signals: XSignal[]): string {
  return [...new Set(signals.map((signal) => X_SIGNAL_KIND_LABELS[signal.kind]))].join(', ')
}

export function describeXSignalOrigins(signals: XSignal[]): string {
  return Object.values(XSignalOrigin)
    .flatMap((origin) => {
      const count = signals.filter((signal) => signal.origin === origin).length
      const [singular, plural] = ORIGIN_NOUNS[origin]

      return count ? [`${count} ${count === 1 ? singular : plural}`] : []
    })
    .join(' · ')
}

export function countXBrandReplies(signals: XSignal[]): number {
  return signals.filter(
    (signal) => signal.origin === XSignalOrigin.REPLY && signal.brandReplied === true,
  ).length
}

function normalizeTopic(topic: string): string {
  return topic.trim().toLowerCase()
}

function sortByNewest(signals: XSignal[]): XSignal[] {
  return [...signals].sort((first, second) =>
    (second.date ?? '').localeCompare(first.date ?? ''),
  )
}
