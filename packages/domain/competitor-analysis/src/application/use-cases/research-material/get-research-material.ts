import { DangerErrors, DomainError, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  ResearchMaterial,
  ResearchName,
} from '@domain/competitor-analysis/enterprise/entities/research-material'

interface Payload {
  projectId: string
  research: ResearchName
  materialId: string
}

type Response = ResearchMaterial

export class GetResearchMaterialUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'researchMaterial'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const material = await this.repos.researchMaterial.findById({
      projectId,
      research: payload.research,
      id: createID(payload.materialId),
    })

    if (!material) {
      throw new DomainError({ code: 'RESEARCH_MATERIAL_NOT_FOUND', errorType: DangerErrors.NOT_FOUND })
    }

    return material
  }
}
