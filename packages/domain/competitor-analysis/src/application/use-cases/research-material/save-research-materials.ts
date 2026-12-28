import { UseCase, createID } from '@domain/base'
import type { ResearchMaterialSaveResult } from '@domain/competitor-analysis/application/repositories/research-material'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  ResearchMaterial,
  ResearchMaterialItem,
  ResearchName,
} from '@domain/competitor-analysis/enterprise/entities/research-material'

interface Payload {
  projectId: string
  research: ResearchName
  items: ResearchMaterialItem[]
}

type Response = ResearchMaterialSaveResult

export class SaveResearchMaterialsUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'researchMaterial'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    return this.repos.researchMaterial.saveMany(
      payload.items.map((item) =>
        ResearchMaterial.create({ ...item, projectId, research: payload.research }),
      ),
    )
  }
}
