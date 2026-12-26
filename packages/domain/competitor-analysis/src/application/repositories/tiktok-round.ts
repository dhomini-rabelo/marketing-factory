import { ID } from '@domain/base'
import { TiktokRound } from '@domain/competitor-analysis/enterprise/entities/tiktok-round'

export abstract class TiktokRoundRepository {
  abstract create(round: TiktokRound): Promise<TiktokRound>
  abstract replace(round: TiktokRound): Promise<TiktokRound>
  abstract findInProject(input: { projectId: ID; roundId: ID }): Promise<TiktokRound | null>
  abstract listByProject(projectId: ID): Promise<TiktokRound[]>
}
