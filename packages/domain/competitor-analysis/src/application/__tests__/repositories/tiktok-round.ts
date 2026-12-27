import { ID } from '@domain/base'
import { TiktokRoundRepository } from '@domain/competitor-analysis/application/repositories/tiktok-round'
import { TiktokRound } from '@domain/competitor-analysis/enterprise/entities/tiktok-round'

export class InMemoryTiktokRoundRepository extends TiktokRoundRepository {
  public rounds: TiktokRound[] = []

  async create(round: TiktokRound): Promise<TiktokRound> {
    this.rounds.push(round)
    return round
  }

  async replace(round: TiktokRound): Promise<TiktokRound> {
    this.rounds = this.rounds.map((stored) => (stored.id.isEqual(round.id) ? round : stored))
    return round
  }

  async findInProject(input: { projectId: ID; roundId: ID }): Promise<TiktokRound | null> {
    const rounds = await this.listByProject(input.projectId)

    return rounds.find((round) => round.id.isEqual(input.roundId)) ?? null
  }

  async listByProject(projectId: ID): Promise<TiktokRound[]> {
    return this.rounds
      .filter((round) => round.props.projectId.isEqual(projectId))
      .sort(
        (first, second) =>
          second.props.data.collectedAt.localeCompare(first.props.data.collectedAt) ||
          second.props.createdAt.getTime() - first.props.createdAt.getTime(),
      )
  }
}
