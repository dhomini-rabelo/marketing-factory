import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { orderXCompetitors } from '@domain/competitor-analysis/application/utils/order-x-competitors'
import {
  XCollectionStatus,
  XCompetitorData,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import { XRound, XTool } from '@domain/competitor-analysis/enterprise/entities/x-round'

export type XPreviousRound = {
  round: XRound
  competitors: XCompetitorData[]
}

export async function findPreviousXRound(
  repos: Pick<CompetitorAnalysisRepos, 'xRound'>,
  round: XRound,
): Promise<XPreviousRound | null> {
  if (round.props.tool === XTool.CLAUDE_CODE) {
    return null
  }

  const startedAt = Date.parse(round.props.startedAt)
  const rounds = await repos.xRound.listRounds(round.props.projectId)
  const newestFirst = rounds
    .filter(
      (candidate) =>
        candidate.props.tool === round.props.tool &&
        Date.parse(candidate.props.startedAt) < startedAt,
    )
    .sort(
      (first, second) =>
        Date.parse(second.props.startedAt) - Date.parse(first.props.startedAt),
    )

  for (const candidate of newestFirst) {
    const competitors = orderXCompetitors(
      candidate.props.expectedCompetitors,
      await repos.xRound.listCompetitors(candidate.id),
    )
    const hasCompleteCompetitor = competitors.some(
      (competitor) => competitor.props.data.status === XCollectionStatus.COMPLETE,
    )

    if (hasCompleteCompetitor) {
      return { round: candidate, competitors }
    }
  }

  return null
}
