import { ID } from '@domain/base'
import {
  XRoundRepository,
  XSaveResult,
} from '@domain/competitor-analysis/application/repositories/x-round'
import { XCompetitorData } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import { XRound } from '@domain/competitor-analysis/enterprise/entities/x-round'
import { XRoundDocument } from '@domain/competitor-analysis/enterprise/entities/x-round-document'

export class InMemoryXRoundRepository extends XRoundRepository {
  public rounds: XRound[] = []
  public competitors: XCompetitorData[] = []
  public documents: XRoundDocument[] = []

  async createRound(round: XRound): Promise<XRound> {
    this.rounds.push(round)
    return round
  }

  async findRound(input: { projectId: ID; roundId: ID }): Promise<XRound | null> {
    const round = this.rounds.find(
      (item) => item.id.isEqual(input.roundId) && item.props.projectId.isEqual(input.projectId),
    )

    return round ?? null
  }

  async listRounds(projectId: ID): Promise<XRound[]> {
    return this.rounds.filter((round) => round.props.projectId.isEqual(projectId))
  }

  async saveCompetitor(competitor: XCompetitorData): Promise<XSaveResult> {
    const existing = await this.findCompetitor({
      roundId: competitor.props.roundId,
      normalizedName: competitor.props.normalizedName,
    })

    if (!existing) {
      this.competitors.push(competitor)
      return { wasCreated: true }
    }

    this.competitors[this.competitors.indexOf(existing)] = XCompetitorData.reference(
      existing.id,
      competitor.props,
    )

    return { wasCreated: false }
  }

  async findCompetitor(input: {
    roundId: ID
    normalizedName: string
  }): Promise<XCompetitorData | null> {
    const competitor = this.competitors.find(
      (item) =>
        item.props.roundId.isEqual(input.roundId) &&
        item.props.normalizedName === input.normalizedName,
    )

    return competitor ?? null
  }

  async listCompetitors(roundId: ID): Promise<XCompetitorData[]> {
    return this.competitors.filter((item) => item.props.roundId.isEqual(roundId))
  }

  async saveDocument(document: XRoundDocument): Promise<XSaveResult> {
    const position = this.documents.findIndex(
      (item) =>
        item.props.roundId.isEqual(document.props.roundId) &&
        item.props.kind === document.props.kind,
    )

    if (position === -1) {
      this.documents.push(document)
      return { wasCreated: true }
    }

    this.documents[position] = XRoundDocument.reference(this.documents[position].id, document.props)

    return { wasCreated: false }
  }

  async listDocuments(roundId: ID): Promise<XRoundDocument[]> {
    return this.documents.filter((item) => item.props.roundId.isEqual(roundId))
  }
}
