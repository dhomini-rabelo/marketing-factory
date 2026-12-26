import { type XRound, XStage, XStageStatus } from '@/api/models/x'
import type { XSignal } from '@/api/models/x-competitor'
import { listXOfficialReplies } from '@/pages/x/utils/x-official-replies'
import { normalizeXTopic } from '@/pages/x/utils/x-topics'

export type XAudienceColumn = {
  name: string
  replies: XSignal[] | null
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

export function listXAudienceColumns(round: XRound): XAudienceColumn[] {
  return round.expectedCompetitors.map(({ name }) => {
    const competitor = round.competitors.find((item) => item.name === name)
    const replies = competitor ? listXOfficialReplies(competitor) : []
    const isRead =
      competitor &&
      (replies.length > 0 || competitor.stages[XStage.CONVERSATIONS] !== XStageStatus.NOT_STARTED)

    return { name, replies: isRead ? replies : null }
  })
}

export function listXTopicReplies(replies: XSignal[], topic: string): XSignal[] {
  const wanted = normalizeXTopic(topic)

  return replies.filter((signal) => normalizeXTopic(signal.topic) === wanted)
}

export function listXAudienceRows(
  topics: string[],
  columns: XAudienceColumn[],
): XAudienceRowData[] {
  const replies = columns.flatMap((column) => column.replies ?? [])

  return topics
    .map((topic) => ({ topic, total: listXTopicReplies(replies, topic).length }))
    .filter((row) => row.total > 0)
    .sort(
      (first, second) =>
        second.total - first.total || first.topic.localeCompare(second.topic, 'pt-BR'),
    )
}

export function findXAudienceMaximum(
  rows: XAudienceRowData[],
  columns: XAudienceColumn[],
): number {
  const values = rows.flatMap(({ topic }) =>
    columns.map((column) => listXTopicReplies(column.replies ?? [], topic).length),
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

export function describeXReplyCount(count: number): string {
  return `${count} ${count === 1 ? 'resposta' : 'respostas'}`
}

export type XReadAudienceColumn = XAudienceColumn & {
  replies: NonNullable<XAudienceColumn['replies']>
}

export function isXReadAudienceColumn(column: XAudienceColumn): column is XReadAudienceColumn {
  return column.replies !== null
}
