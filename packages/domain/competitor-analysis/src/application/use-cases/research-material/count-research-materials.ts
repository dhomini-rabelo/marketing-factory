import { UseCase, createID } from '@domain/base'
import type { ResearchMaterialCount } from '@domain/competitor-analysis/application/repositories/research-material'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { ResearchName } from '@domain/competitor-analysis/enterprise/entities/research-material'

interface Payload {
  projectId: string
  research: ResearchName
}

type Response = ResearchMaterialCount[]

export class CountResearchMaterialsUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'researchMaterial'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    return this.repos.researchMaterial.countByKind({ projectId, research: payload.research })
  }
}
