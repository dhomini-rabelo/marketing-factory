import { DangerErrors, DomainError, UseCase, createID } from '@domain/base'
import type {
  ResearchMaterialAddResult,
  ResearchMaterialConflict,
} from '@domain/competitor-analysis/application/repositories/research-material'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  ResearchMaterial,
  ResearchMaterialProps,
} from '@domain/competitor-analysis/enterprise/entities/research-material'

interface Payload {
  projectId: string
  items: Omit<ResearchMaterialProps, 'projectId'>[]
}

type Response = ResearchMaterialAddResult

export class AddMissingResearchMaterialsUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'researchMaterial'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const result = await this.repos.researchMaterial.addMissing(
      payload.items.map((item) => ResearchMaterial.create({ ...item, projectId })),
    )

    this.validateNoConflicts(result.conflicts)

    return result
  }

  private validateNoConflicts(conflicts: ResearchMaterialConflict[]): void {
    if (conflicts.length > 0) {
      throw new DomainError({
        code: 'RESEARCH_MATERIAL_CONFLICT',
        errorType: DangerErrors.DATA_INTEGRITY,
        variables: conflicts.map((conflict) => `${conflict.research}/${conflict.kind}/${conflict.id}`),
      })
    }
  }
}
