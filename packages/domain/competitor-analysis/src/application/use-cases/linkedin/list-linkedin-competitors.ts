import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { sortCompetitors } from '@domain/competitor-analysis/application/use-cases/competitor/sort-competitors'
import { normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'
import { LinkedinCompetitorSummary } from '@domain/competitor-analysis/enterprise/entities/linkedin-competitor-data'

interface Payload {
  projectId: string
}

type Response = LinkedinCompetitorSummary[]

export class ListLinkedinCompetitorsUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      'project' | 'competitor' | 'linkedinCompetitor'
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)
    const competitors = sortCompetitors(await this.repos.competitor.listByProject(projectId))
    const saved = await this.repos.linkedinCompetitor.listByProject(projectId)

    return competitors.flatMap((competitor) => {
      const normalizedName = normalizeCompetitorName(competitor.props.name)
      const record = saved.find((item) => item.props.normalizedName === normalizedName)

      if (!record) {
        return []
      }

      const { data } = record.props

      return [
        {
          name: competitor.props.name,
          normalizedName,
          status: data.status,
          followers: data.followers,
          collectedAt: data.collectedAt,
          postCount: data.posts.length,
        },
      ]
    })
  }
}
