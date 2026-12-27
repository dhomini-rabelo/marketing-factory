import {
  X_COLLECTION_FORMAT,
  type GetXIndicatorsUseCase,
  type GetXRoundUseCase,
  type ListXRoundsUseCase,
  type XCategoryDocument,
  type XCompetitorData,
  type XCompetitorDocument,
  type XCreatorsDocument,
  type XIndicator,
  type XMentionIndicator,
  type XPostIndicator,
  type XRound,
  type XRoundSummary,
  type XSynthesisDocument,
} from '@domain/competitor-analysis'
import type { XRoundSection } from '@infra/http/routes/x/parse-x-round-include'

type GetXRoundResult = Awaited<ReturnType<GetXRoundUseCase['execute']>>
type ListXRoundsResult = Awaited<ReturnType<ListXRoundsUseCase['execute']>>
type GetXIndicatorsResult = Awaited<ReturnType<GetXIndicatorsUseCase['execute']>>

export type XRoundSummaryHttp = Omit<XRoundSummary, 'round'> & {
  id: string
  tool: XRound['props']['tool']
  startedAt: string
  note: string | null
  createdAt: string
  expectedCompetitors: XRound['props']['expectedCompetitors']
  expectedCompetitorsCount: number
}

export type XRoundListHttp = {
  collectionFormat: number
  rounds: XRoundSummaryHttp[]
}

export type XCompetitorHttp = XCompetitorDocument & { name: string }

export type XRoundHttp = XRoundSummaryHttp & {
  competitors?: XCompetitorHttp[]
  creators?: XCreatorsDocument | null
  category?: XCategoryDocument | null
  synthesis?: XSynthesisDocument | null
}

export type XIndicatorsHttp = {
  roundId: string
  previousRoundId: string | null
  indicators: XIndicator[]
  posts: XPostIndicator[]
  mentions: XMentionIndicator[]
}

export class XRoundPresenter {
  static toIdHttp(round: XRound): { id: string } {
    return { id: round.id.toString() }
  }

  static toSummaryHttp(summary: XRoundSummary): XRoundSummaryHttp {
    const { round, ...check } = summary

    return {
      ...check,
      id: round.id.toString(),
      tool: round.props.tool,
      startedAt: round.props.startedAt,
      note: round.props.note,
      createdAt: round.props.createdAt.toISOString(),
      expectedCompetitors: round.props.expectedCompetitors,
      expectedCompetitorsCount: round.props.expectedCompetitors.length,
    }
  }

  static toListHttp(result: ListXRoundsResult): XRoundListHttp {
    return {
      collectionFormat: X_COLLECTION_FORMAT,
      rounds: result.rounds.map((summary) => XRoundPresenter.toSummaryHttp(summary)),
    }
  }

  static toCompetitorHttp(competitor: XCompetitorData): XCompetitorHttp {
    return { name: competitor.props.name, ...competitor.props.data }
  }

  static toHttp(result: GetXRoundResult, sections: XRoundSection[]): XRoundHttp {
    const competitors = result.competitors.map((competitor) =>
      XRoundPresenter.toCompetitorHttp(competitor),
    )

    return {
      ...XRoundPresenter.toSummaryHttp(result.summary),
      ...(sections.includes('competitors') && { competitors }),
      ...(sections.includes('creators') && { creators: result.creators }),
      ...(sections.includes('category') && { category: result.category }),
      ...(sections.includes('synthesis') && { synthesis: result.synthesis }),
    }
  }

  static toIndicatorsHttp(result: GetXIndicatorsResult): XIndicatorsHttp {
    return {
      roundId: result.roundId.toString(),
      previousRoundId: result.previousRoundId?.toString() ?? null,
      indicators: result.indicators,
      posts: result.posts,
      mentions: result.mentions,
    }
  }
}
