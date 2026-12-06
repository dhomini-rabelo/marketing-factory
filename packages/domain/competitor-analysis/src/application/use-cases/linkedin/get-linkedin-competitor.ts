import { DangerErrors, DomainError, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { findProjectCompetitor } from '@domain/competitor-analysis/application/use-cases/seo/find-project-competitor'
import { normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'
import { LinkedinCompetitorData } from '@domain/competitor-analysis/enterprise/entities/linkedin-competitor-data'

interface Payload {
  projectId: string
  name: string
}

type Response = LinkedinCompetitorData

export class GetLinkedinCompetitorUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      'project' | 'competitor' | 'linkedinCompetitor'
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)
    const competitor = await findProjectCompetitor(this.repos, { projectId, name: payload.name })

    const data = await this.repos.linkedinCompetitor.findByCompetitor(
      projectId,
      normalizeCompetitorName(competitor.props.name),
    )

    if (!data) {
      throw new DomainError({
        code: 'LINKEDIN_POSTS_NOT_FOUND',
        errorType: DangerErrors.NOT_FOUND,
      })
    }

    return data
  }
}
