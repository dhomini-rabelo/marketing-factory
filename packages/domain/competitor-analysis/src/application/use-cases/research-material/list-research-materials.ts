import { UseCase, createID } from '@domain/base'
import type { ResearchMaterialPage } from '@domain/competitor-analysis/application/repositories/research-material'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { RESEARCH_MATERIALS_PAGE_SIZE } from '@domain/competitor-analysis/application/utils/research-materials-page-size'
import {
  ResearchMaterialKind,
  ResearchName,
} from '@domain/competitor-analysis/enterprise/entities/research-material'

interface Payload {
  projectId: string
  research: ResearchName
  kind: ResearchMaterialKind
  offset: number
}

type Response = ResearchMaterialPage

export class ListResearchMaterialsUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'researchMaterial'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    return this.repos.researchMaterial.listPage({
      projectId,
      research: payload.research,
      kind: payload.kind,
      offset: payload.offset,
      limit: RESEARCH_MATERIALS_PAGE_SIZE,
    })
  }
}
