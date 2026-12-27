import { DangerErrors, DomainError, ID, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { TiktokRound } from '@domain/competitor-analysis/enterprise/entities/tiktok-round'

export async function requireTiktokRound(
  repos: Pick<CompetitorAnalysisRepos, 'tiktokRound'>,
  input: { projectId: ID; roundId: string },
): Promise<TiktokRound> {
  const round = await repos.tiktokRound.findInProject({
    projectId: input.projectId,
    roundId: createID(input.roundId),
  })

  if (!round) {
    throw new DomainError({ code: 'TIKTOK_ROUND_NOT_FOUND', errorType: DangerErrors.NOT_FOUND })
  }

  return round
}
