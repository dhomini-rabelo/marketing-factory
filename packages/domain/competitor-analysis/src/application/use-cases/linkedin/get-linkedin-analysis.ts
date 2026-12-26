import { DangerErrors, DomainError, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { LinkedinAnalysis } from '@domain/competitor-analysis/enterprise/entities/linkedin-analysis'

interface Payload {
  projectId: string
}

type Response = LinkedinAnalysis

export class GetLinkedinAnalysisUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'linkedinAnalysis'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const analysis = await this.repos.linkedinAnalysis.findByProject(projectId)

    if (!analysis) {
      throw new DomainError({
        code: 'LINKEDIN_ANALYSIS_NOT_FOUND',
        errorType: DangerErrors.NOT_FOUND,
      })
    }

    return analysis
  }
}
