import { DangerErrors, DomainError, ID, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { XRound } from '@domain/competitor-analysis/enterprise/entities/x-round'

export async function resolveXRound(
  repos: Pick<CompetitorAnalysisRepos, 'xRound'>,
  input: { projectId: ID; roundId: string },
): Promise<XRound> {
  const round = await repos.xRound.findRound({
    projectId: input.projectId,
    roundId: createID(input.roundId),
  })

  if (!round) {
    throw new DomainError({ code: 'X_ROUND_NOT_FOUND', errorType: DangerErrors.NOT_FOUND })
  }

  return round
}
