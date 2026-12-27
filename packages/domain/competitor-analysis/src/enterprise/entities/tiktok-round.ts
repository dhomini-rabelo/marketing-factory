import { Entity, ID } from '@domain/base'
import {
  TiktokQueryStatus,
  TiktokRoundData,
} from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'
import { getTiktokRoundScript } from '@domain/competitor-analysis/enterprise/entities/tiktok-round-script'

export enum TiktokRoundStatus {
  COMPLETE = 'complete',
  PARTIAL = 'partial',
}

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

  const { queryTotal } = getTiktokRoundScript(round.props.data)

  return listQueryNumbers(1, queryTotal).filter((number) => !reportedNumbers.has(number))
}

export function countDoneTiktokQueries(round: TiktokRound): number {
  return countDoneQueriesBetween(round, 1, getTiktokRoundScript(round.props.data).queryTotal)
}

export function listTiktokBlockCoverage(round: TiktokRound) {
  return getTiktokRoundScript(round.props.data).blocks.map(({ block, first, last }) => ({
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
