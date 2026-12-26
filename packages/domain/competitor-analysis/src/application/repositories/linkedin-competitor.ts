import { ID } from '@domain/base'
import { LinkedinCompetitorData } from '@domain/competitor-analysis/enterprise/entities/linkedin-competitor-data'

export abstract class LinkedinCompetitorRepository {
  abstract replaceForCompetitor(
    data: LinkedinCompetitorData,
  ): Promise<{ data: LinkedinCompetitorData; wasCreated: boolean }>
  abstract findByCompetitor(
    projectId: ID,
    normalizedName: string,
  ): Promise<LinkedinCompetitorData | null>
  abstract listByProject(projectId: ID): Promise<LinkedinCompetitorData[]>
}
