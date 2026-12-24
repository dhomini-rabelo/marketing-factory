import { ID, UseCase, createID } from '@domain/base'
import { NoActiveCompetitorsError } from '@domain/competitor-analysis/application/errors/no-active-competitors-error'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { sortCompetitors } from '@domain/competitor-analysis/application/use-cases/competitor/sort-competitors'
import { validateXRound } from '@domain/competitor-analysis/application/validation/x-round'
import {
  CompetitorApproval,
  normalizeCompetitorName,
} from '@domain/competitor-analysis/enterprise/entities/competitor'
import {
  XExpectedCompetitor,
  XRound,
  XTool,
} from '@domain/competitor-analysis/enterprise/entities/x-round'
import { getNow } from '@modules/utils'

interface Payload {
  projectId: string
  tool: string
  startedAt: string
  note: string | null
}

type Response = XRound

export class CreateXRoundUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'competitor' | 'xRound'>,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)
    validateXRound(payload)

    const expectedCompetitors = await this.listExpectedCompetitors(projectId)
    const note = payload.note?.trim()

    return this.repos.xRound.createRound(
      XRound.create({
        projectId,
        tool: payload.tool as XTool,
        startedAt: payload.startedAt,
        note: note ? note : null,
        expectedCompetitors,
        createdAt: getNow(),
      }),
    )
  }

  private async listExpectedCompetitors(projectId: ID): Promise<XExpectedCompetitor[]> {
    const approval = await this.repos.competitor.getApproval(projectId)
    const competitors = await this.repos.competitor.listByProject(projectId)
    const activeCompetitors = sortCompetitors(
      competitors.filter((competitor) => !competitor.props.incorrect),
    )

    if (approval !== CompetitorApproval.APPROVED || activeCompetitors.length === 0) {
      throw new NoActiveCompetitorsError()
    }

    return activeCompetitors.map((competitor) => ({
      name: competitor.props.name,
      normalizedName: normalizeCompetitorName(competitor.props.name),
    }))
  }
}
