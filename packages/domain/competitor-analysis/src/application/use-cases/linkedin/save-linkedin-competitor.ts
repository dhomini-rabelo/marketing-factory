import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { findProjectCompetitor } from '@domain/competitor-analysis/application/use-cases/seo/find-project-competitor'
import { normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'
import {
  LinkedinCompetitorData,
  LinkedinCompetitorPayload,
} from '@domain/competitor-analysis/enterprise/entities/linkedin-competitor-data'

interface Payload {
  projectId: string
  name: string
  data: LinkedinCompetitorPayload
}

type Response = { data: LinkedinCompetitorData; wasCreated: boolean }

export class SaveLinkedinCompetitorUseCase implements UseCase<Payload, Response> {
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

    const competitorData = LinkedinCompetitorData.create({
      projectId,
      name: competitor.props.name,
      normalizedName: normalizeCompetitorName(competitor.props.name),
      data: payload.data,
    })

    return this.repos.linkedinCompetitor.replaceForCompetitor(competitorData)
  }
}
