import { type XCompetitor, type XRound, XStage, XStageStatus } from '@/api/models/x'
import type { XIndicator } from '@/api/models/x-indicators'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

export type XAudienceColumn = {
  name: string
  signalsCount: number | null
}

export type XAudienceRowData = {
  topic: string
  total: number
}

export enum XAudienceTone {
  STRONG = 'strong',
  MEDIUM = 'medium',
  SOFT = 'soft',
  NONE = 'none',
}

const STRONG_SHARE = 0.75
const MEDIUM_SHARE = 0.45

export function buildXAudienceTotalKey(topic: string): string {
  return `all/${buildTopicCountPath(topic)}`
}

export function buildXAudienceCellKey(competitorName: string, topic: string): string {
  return buildXCompetitorKey(competitorName, buildTopicCountPath(topic))
}

export function listXAudienceColumns(round: XRound): XAudienceColumn[] {
  return round.expectedCompetitors.map(({ name }) => {
    const competitor = round.competitors.find((item) => item.name === name)

    return {
      name,
      signalsCount: competitor && hasReadAudience(competitor) ? competitor.signals.length : null,
    }
  })
}

export function listXAudienceRows(
  topics: string[],
  indicators: XIndicator[],
): XAudienceRowData[] {
  return topics
    .map((topic) => ({
      topic,
      total: readValue(indicators, buildXAudienceTotalKey(topic)),
    }))
    .filter((row) => row.total > 0)
    .sort(
      (first, second) =>
        second.total - first.total || first.topic.localeCompare(second.topic, 'pt-BR'),
    )
}

export function findXAudienceMaximum(
  rows: XAudienceRowData[],
  columns: XAudienceColumn[],
  indicators: XIndicator[],
): number {
  const values = rows.flatMap(({ topic }) =>
    columns.map(({ name }) => readValue(indicators, buildXAudienceCellKey(name, topic))),
  )

  return Math.max(0, ...values)
}

export function pickXAudienceTone(value: number, maximum: number): XAudienceTone {
  if (value <= 0 || maximum <= 0) {
    return XAudienceTone.NONE
  }

  const share = value / maximum

  if (share >= STRONG_SHARE) {
    return XAudienceTone.STRONG
  }

  return share >= MEDIUM_SHARE ? XAudienceTone.MEDIUM : XAudienceTone.SOFT
}

export function describeXSignalCount(count: number): string {
  return `${count} ${count === 1 ? 'sinal' : 'sinais'}`
}

function buildTopicCountPath(topic: string): string {
  return `signals/topic/${encodeURIComponent(topic)}/count`
}

function hasReadAudience({ signals, stages }: XCompetitor): boolean {
  const wasSkipped = [XStage.CONVERSATIONS, XStage.MENTIONS].every(
    (stage) => stages[stage] === XStageStatus.NOT_STARTED,
  )

  return signals.length > 0 || !wasSkipped
}

function readValue(indicators: XIndicator[], key: string): number {
  return indicators.find((item) => item.key === key)?.value ?? 0
}
