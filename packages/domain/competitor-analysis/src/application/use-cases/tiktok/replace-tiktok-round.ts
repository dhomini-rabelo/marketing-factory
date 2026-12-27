import { UseCase, createID } from '@domain/base'
import {
  TiktokRoundRejectedError,
  TiktokRoundRule,
} from '@domain/competitor-analysis/application/errors/tiktok-round-rejected-error'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { requireTiktokRound } from '@domain/competitor-analysis/application/use-cases/tiktok/require-tiktok-round'
import { validateTiktokRound } from '@domain/competitor-analysis/application/validation/tiktok-round'
import { TiktokRound } from '@domain/competitor-analysis/enterprise/entities/tiktok-round'
import { TiktokRoundData } from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'
import { getNow } from '@modules/utils'

interface Payload {
  projectId: string
  roundId: string
  data: TiktokRoundData
}

type Response = TiktokRound

export class ReplaceTiktokRoundUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'tiktokRound'>,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const round = await requireTiktokRound(this.repos, { projectId, roundId: payload.roundId })

    this.requireSameScriptVersion(round, payload.data)
    validateTiktokRound(payload.data)

    return this.repos.tiktokRound.replace(
      TiktokRound.reference(round.id, {
        projectId,
        data: payload.data,
        createdAt: round.props.createdAt,
        savedAt: getNow(),
      }),
    )
  }

  private requireSameScriptVersion(round: TiktokRound, data: TiktokRoundData): void {
    const savedVersion = round.props.data.scriptVersion

    if (savedVersion === data.scriptVersion) {
      return
    }

    throw new TiktokRoundRejectedError([
      {
        field: 'scriptVersion',
        code: TiktokRoundRule.SCRIPT_VERSION_CHANGED,
        variables: savedVersion === undefined ? [] : [String(savedVersion)],
      },
    ])
  }
}
