import { Entity, ID } from '@domain/base'
import {
  TiktokQueryStatus,
  TiktokRoundData,
} from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'

export enum TiktokRoundStatus {
  COMPLETE = 'complete',
  PARTIAL = 'partial',
}

export const TIKTOK_QUERY_TOTAL = 33

export const TIKTOK_QUERY_BLOCKS = [
  { block: 'TikTok One', first: 1, last: 16 },
  { block: 'Biblioteca Comercial', first: 17, last: 23 },
  { block: 'Creative Center', first: 24, last: 29 },
  { block: 'Creator Search Insights', first: 30, last: TIKTOK_QUERY_TOTAL },
]

export interface TiktokRoundProps {
  projectId: ID
  data: TiktokRoundData
  createdAt: Date
  savedAt: Date
}

export class TiktokRound extends Entity<TiktokRoundProps> {
  static create(props: TiktokRoundProps) {
    return new TiktokRound(props)
  }

  static reference(id: ID, props: TiktokRoundProps) {
    return new TiktokRound(props, id)
  }
}

export function listMissingTiktokQueries(round: TiktokRound): number[] {
  const reportedNumbers = new Set(round.props.data.queries.map((query) => query.number))

  return listQueryNumbers(1, TIKTOK_QUERY_TOTAL).filter((number) => !reportedNumbers.has(number))
}

export function countDoneTiktokQueries(round: TiktokRound): number {
  return countDoneQueriesBetween(round, 1, TIKTOK_QUERY_TOTAL)
}

export function listTiktokBlockCoverage(round: TiktokRound) {
  return TIKTOK_QUERY_BLOCKS.map(({ block, first, last }) => ({
    block,
    done: countDoneQueriesBetween(round, first, last),
    total: listQueryNumbers(first, last).length,
  }))
}

export function getTiktokRoundStatus(round: TiktokRound): TiktokRoundStatus {
  return listMissingTiktokQueries(round).length === 0
    ? TiktokRoundStatus.COMPLETE
    : TiktokRoundStatus.PARTIAL
}

function countDoneQueriesBetween(round: TiktokRound, first: number, last: number): number {
  const doneNumbers = new Set(
    round.props.data.queries
      .filter((query) => query.status === TiktokQueryStatus.DONE)
      .map((query) => query.number),
  )

  return listQueryNumbers(first, last).filter((number) => doneNumbers.has(number)).length
}

function listQueryNumbers(first: number, last: number): number[] {
  return Array.from({ length: last - first + 1 }, (_, offset) => first + offset)
}
