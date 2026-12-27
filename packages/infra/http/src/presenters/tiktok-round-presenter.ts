import {
  countDoneTiktokQueries,
  getTiktokRoundScript,
  getTiktokRoundStatus,
  listMissingTiktokQueries,
  listTiktokBlockCoverage,
  TiktokRound,
  TiktokRoundData,
  TiktokRoundStatus,
} from '@domain/competitor-analysis'

export type TiktokRoundSummaryHttp = {
  id: string
  collectedAt: string
  createdAt: string
  savedAt: string
  status: `${TiktokRoundStatus}`
  done: number
  total: number
}

export type TiktokRoundHttp = TiktokRoundSummaryHttp & {
  missingQueries: number[]
  blocks: { block: string; done: number; total: number }[]
  data: TiktokRoundData
}

export class TiktokRoundPresenter {
  static toIdHttp(round: TiktokRound): { id: string } {
    return { id: round.id.toValue() }
  }

  static toListHttp(result: { rounds: TiktokRound[] }): { rounds: TiktokRoundSummaryHttp[] } {
    return { rounds: result.rounds.map((round) => TiktokRoundPresenter.toSummaryHttp(round)) }
  }

  static toHttp(round: TiktokRound): TiktokRoundHttp {
    return {
      ...TiktokRoundPresenter.toSummaryHttp(round),
      missingQueries: listMissingTiktokQueries(round),
      blocks: listTiktokBlockCoverage(round),
      data: round.props.data,
    }
  }

  private static toSummaryHttp(round: TiktokRound): TiktokRoundSummaryHttp {
    const { props } = round

    return {
      id: round.id.toValue(),
      collectedAt: props.data.collectedAt,
      createdAt: props.createdAt.toISOString(),
      savedAt: props.savedAt.toISOString(),
      status: getTiktokRoundStatus(round),
      done: countDoneTiktokQueries(round),
      total: getTiktokRoundScript(props.data).queryTotal,
    }
  }
}
