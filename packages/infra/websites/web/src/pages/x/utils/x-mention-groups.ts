import { XMentionGroup, XStage, XStageStatus, type XCompetitor, type XIndicators } from '@/api/models/x'
import { XSignalKind, XSignalOrigin, type XMention, type XSignal } from '@/api/models/x-competitor'
import { buildXCompetitorKey } from './x-competitor-keys'
import { buildXPostFocusKey } from './x-focus-key'

export const X_UNGROUPED = 'ungrouped'
export const X_NO_TOPIC = 'Sem assunto marcado'
export const X_UNCHECKED_INTEREST = 'unchecked'
export const X_VISIBLE_GROUP_CARDS = 10

export type XMentionGroupId = XMentionGroup | typeof X_UNGROUPED

export type XMentionEntry = {
  competitor: XCompetitor
  mention: XMention
  group: XMentionGroupId
  topics: string[]
  mainTopic: string | null
}

export type XMentionSelection = {
  company: string
  topic: string
  language: string
  interest: string
}

export const X_EMPTY_MENTION_SELECTION: XMentionSelection = {
  company: '',
  topic: '',
  language: '',
  interest: '',
}

export enum XMentionLanguageOption {
  PT = 'pt',
  EN = 'en',
  OTHER = 'other',
}

export enum XMentionOrder {
  NEWEST = 'newest',
  INTERACTION = 'interaction',
}

export type XMentionTopicBlock = {
  topic: string
  total: number
  entries: XMentionEntry[]
}

const GROUP_SIGNAL_KINDS: Partial<Record<XMentionGroupId, XSignalKind>> = {
  [XMentionGroup.COMPLAINTS]: XSignalKind.COMPLAINT,
  [XMentionGroup.PRAISE]: XSignalKind.PRAISE,
}

export function listXMentionSignals(
  signals: XSignal[],
  mention: Pick<XMention, 'url'>,
): XSignal[] {
  const key = buildXPostFocusKey(mention.url)

  return signals.filter(
    (signal) =>
      signal.origin === XSignalOrigin.MENTION && buildXPostFocusKey(signal.sourceUrl) === key,
  )
}

export function listXMentionEntries(
  competitors: XCompetitor[],
  indicators: XIndicators | undefined,
): XMentionEntry[] {
  return competitors.flatMap((competitor) =>
    competitor.mentions.map((mention) => {
      const group =
        indicators?.mentions.find(
          (item) => item.competitor === competitor.name && item.url === mention.url,
        )?.group ?? X_UNGROUPED
      const signals = listXMentionSignals(competitor.signals, mention)
      const main =
        signals.find((signal) => signal.kind === GROUP_SIGNAL_KINDS[group]) ?? signals[0]
      const topics = signals.map((signal) => signal.topic.trim()).filter(Boolean)

      return { competitor, mention, group, topics, mainTopic: main?.topic.trim() || null }
    }),
  )
}

export function toXTopicKey(topic: string): string {
  return topic.trim().toLowerCase()
}

export function listXMentionTopics(entries: XMentionEntry[]): { value: string; label: string }[] {
  const topics = new Map<string, string>()

  for (const topic of entries.flatMap((entry) => entry.topics)) {
    const key = toXTopicKey(topic)
    topics.set(key, topics.get(key) ?? topic)
  }

  return [...topics]
    .map(([value, label]) => ({ value, label }))
    .sort((first, second) => first.label.localeCompare(second.label, 'pt-BR'))
}

export function filterXMentionEntries(
  entries: XMentionEntry[],
  { company, topic, language, interest }: XMentionSelection,
): XMentionEntry[] {
  return entries.filter(
    (entry) =>
      (!company || entry.competitor.name === company) &&
      (!topic || entry.topics.some((item) => toXTopicKey(item) === topic)) &&
      (!language || classifyXMentionLanguage(entry.mention.language) === language) &&
      (!interest || (entry.mention.speaker?.interest ?? X_UNCHECKED_INTEREST) === interest),
  )
}

export function sortXMentionEntries(
  entries: XMentionEntry[],
  order: XMentionOrder,
): XMentionEntry[] {
  const interactions = (entry: XMentionEntry) =>
    order === XMentionOrder.INTERACTION ? (getXInteractions(entry.mention) ?? -1) : 0

  return [...entries].sort(
    (first, second) =>
      interactions(second) - interactions(first) ||
      second.mention.publishedAt.localeCompare(first.mention.publishedAt),
  )
}

export function listXMentionTopicBlocks(
  entries: XMentionEntry[],
  selectedTopic: string,
): XMentionTopicBlock[] {
  const blocks = new Map<string, XMentionTopicBlock>()

  for (const entry of entries) {
    const selected = entry.topics.find((topic) => toXTopicKey(topic) === selectedTopic)
    const topic = selected ?? entry.mainTopic ?? X_NO_TOPIC
    const key = toXTopicKey(topic)
    const block = blocks.get(key) ?? { topic, total: 0, entries: [] }
    blocks.set(key, { ...block, total: block.total + 1, entries: [...block.entries, entry] })
  }

  const isUnmarked = (block: XMentionTopicBlock) => Number(block.topic === X_NO_TOPIC)

  return [...blocks.values()].sort(
    (first, second) =>
      isUnmarked(first) - isUnmarked(second) ||
      second.total - first.total ||
      first.topic.localeCompare(second.topic, 'pt-BR'),
  )
}

export function isXSwitchUnchecked(
  competitor: XCompetitor,
  indicators: XIndicators | undefined,
): boolean {
  const key = buildXCompetitorKey(competitor.name, `mentions/group/${XMentionGroup.SWITCHES}`)
  const indicator = indicators?.indicators.find((item) => item.key === key)

  return indicator
    ? indicator.value === null
    : competitor.stages[XStage.REPUTATION] !== XStageStatus.DONE
}

function classifyXMentionLanguage(language: string | null): XMentionLanguageOption {
  const code = language?.toLowerCase().split('-')[0]

  return (
    [XMentionLanguageOption.PT, XMentionLanguageOption.EN].find((option) => option === code) ??
    XMentionLanguageOption.OTHER
  )
}

type XRivalCount = {
  rival: string
  count: number
}

function getXInteractions(item: XMention): number | null {
  const { likes, replies, reposts } = item.metrics

  return likes === null || replies === null || reposts === null ? null : likes + replies + reposts
}

export function countXRivals(mentions: XMention[]): XRivalCount[] {
  const rivals = new Map<string, XRivalCount>()

  for (const name of mentions.flatMap((mention) => mention.rivals)) {
    const normalized = name.trim().toLowerCase()
    const entry = rivals.get(normalized) ?? { rival: name.trim(), count: 0 }
    rivals.set(normalized, { ...entry, count: entry.count + 1 })
  }

  return [...rivals.values()].sort(
    (first, second) =>
      second.count - first.count || first.rival.localeCompare(second.rival, 'pt-BR'),
  )
}
