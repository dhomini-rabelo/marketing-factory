import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { validateTiktokRound } from '@domain/competitor-analysis/application/validation/tiktok-round'
import { TiktokRound } from '@domain/competitor-analysis/enterprise/entities/tiktok-round'
import { TiktokRoundData } from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'
import { getNow } from '@modules/utils'

interface Payload {
  projectId: string
  data: TiktokRoundData
}

type Response = TiktokRound

export class CreateTiktokRoundUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'tiktokRound'>,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    validateTiktokRound(payload.data)

    const now = getNow()
    const round = TiktokRound.create({
      projectId,
      data: payload.data,
      createdAt: now,
      savedAt: now,
    })

    return this.repos.tiktokRound.create(round)
  }
}
