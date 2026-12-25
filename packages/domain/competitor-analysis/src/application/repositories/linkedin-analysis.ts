import { ID } from '@domain/base'
import { LinkedinAnalysis } from '@domain/competitor-analysis/enterprise/entities/linkedin-analysis'

export abstract class LinkedinAnalysisRepository {
  abstract replaceForProject(
    analysis: LinkedinAnalysis,
  ): Promise<{ data: LinkedinAnalysis; wasCreated: boolean }>
  abstract findByProject(projectId: ID): Promise<LinkedinAnalysis | null>
}
