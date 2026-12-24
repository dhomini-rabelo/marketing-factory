import { ID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  XPreviousRound,
  findPreviousXRound,
} from '@domain/competitor-analysis/application/use-cases/x/get-x-indicators/find-previous-x-round'
import type { XIndicatorsReading } from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'
import { XExpectedCompetitor, XRound } from '@domain/competitor-analysis/enterprise/entities/x-round'

export type XIndicatorsInput = XIndicatorsReading & {
  expectedCompetitors: XExpectedCompetitor[]
  previous: XIndicatorsReading | null
}

export async function readXIndicatorsInput(
  repos: Pick<CompetitorAnalysisRepos, 'xRound'>,
  round: XRound,
): Promise<{ input: XIndicatorsInput; previousRoundId: ID | null }> {
  const previousRound = await findPreviousXRound(repos, round)
  const input = {
    expectedCompetitors: round.props.expectedCompetitors,
    competitors: await repos.xRound.listCompetitors(round.id),
    documents: await repos.xRound.listDocuments(round.id),
    previous: await readPrevious(repos, previousRound),
  }

  return { input, previousRoundId: previousRound?.round.id ?? null }
}

async function readPrevious(
  repos: Pick<CompetitorAnalysisRepos, 'xRound'>,
  previous: XPreviousRound | null,
): Promise<XIndicatorsReading | null> {
  if (!previous) {
    return null
  }

  return {
    competitors: previous.competitors,
    documents: await repos.xRound.listDocuments(previous.round.id),
  }
}
