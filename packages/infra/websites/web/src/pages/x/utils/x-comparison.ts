import { XMentionGroup, XStage, XStageStatus, type XCompetitor, type XIndicators } from '@/api/models/x'
import { XSignalKind, type XSignal } from '@/api/models/x-competitor'
import type { XIndicator } from '@/api/models/x-indicators'
import { X_LOAD_FAILED, X_NOT_CALCULATED } from '@/pages/x/utils/format-x-number'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import {
  listXMentionEntries,
  listXMentionSignals,
  X_UNGROUPED,
} from '@/pages/x/utils/x-mention-groups'
import { findXSearchFailure } from '@/pages/x/utils/x-search-failure'
import { normalizeXTopic } from '@/pages/x/utils/x-topics'

type XAccountPostsInput = {
  competitorNames: string[]
  indicators: XIndicator[]
}

const COMPLAINT_KINDS = [XSignalKind.COMPLAINT, XSignalKind.QUESTION]

export function findMainComplaintTopic(signals: XSignal[]): string | null {
  const topics = new Map<string, { topic: string; count: number }>()

  for (const signal of signals.filter((item) => COMPLAINT_KINDS.includes(item.kind))) {
    const normalized = normalizeXTopic(signal.topic)
    const entry = topics.get(normalized) ?? { topic: signal.topic.trim(), count: 0 }
    topics.set(normalized, { ...entry, count: entry.count + 1 })
  }

  const ranked = [...topics.values()].sort(
    (first, second) =>
      second.count - first.count || first.topic.localeCompare(second.topic, 'pt-BR'),
  )

  return ranked[0]?.topic ?? null
}

export function listXAccountPosts({ competitorNames, indicators }: XAccountPostsInput) {
  return competitorNames.flatMap((name) => {
    const key = buildXCompetitorKey(name, 'medianInteractions')
    const median = indicators.find((item) => item.key === key)

    return median ? [{ name, posts: median.sample }] : []
  })
}

export function describeXStageGap(status: XStageStatus): string | null {
  if (status === XStageStatus.NOT_STARTED) {
    return 'ainda não lido'
  }

  return status === XStageStatus.INTERRUPTED ? 'leitura interrompida' : null
}

export function describeXMentionsCaveat({ stages, mentionSearches }: XCompetitor): string | null {
  const stageGap = describeXStageGap(stages[XStage.MENTIONS])

  if (stageGap) {
    return stageGap
  }

  return findXSearchFailure(mentionSearches) ? 'uma busca não funcionou' : null
}

export function describeXMainComplaint(
  competitor: XCompetitor,
  indicators: XIndicators | undefined,
): { text: string; isTopic: boolean } {
  if (!indicators) {
    return { text: X_LOAD_FAILED, isTopic: false }
  }

  const entries = listXMentionEntries([competitor], indicators)
  const complaints = entries.filter((entry) => entry.group === XMentionGroup.COMPLAINTS)
  const topic = findMainComplaintTopic(
    complaints.flatMap(({ mention }) => listXMentionSignals(competitor.signals, mention)),
  )

  if (topic) {
    return { text: topic, isTopic: true }
  }

  if (complaints.length > 0) {
    return { text: 'sem assunto marcado', isTopic: false }
  }

  const gap =
    describeXMentionsCaveat(competitor) ??
    describeXStageGap(competitor.stages[XStage.REPUTATION])

  if (gap) {
    return { text: gap, isTopic: false }
  }

  const isUngrouped = entries.length > 0 && entries.every((entry) => entry.group === X_UNGROUPED)

  return {
    text: isUngrouped ? X_NOT_CALCULATED : 'nenhuma queixa nas menções lidas',
    isTopic: false,
  }
}
