import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  LinkedinAnalysis,
  LinkedinAnalysisPayload,
} from '@domain/competitor-analysis/enterprise/entities/linkedin-analysis'

interface Payload {
  projectId: string
  data: LinkedinAnalysisPayload
}

type Response = { data: LinkedinAnalysis; wasCreated: boolean }

export class SaveLinkedinAnalysisUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'linkedinAnalysis'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const analysis = LinkedinAnalysis.create({
      projectId,
      data: payload.data,
      savedAt: new Date().toISOString(),
    })

    return this.repos.linkedinAnalysis.replaceForProject(analysis)
  }
}
