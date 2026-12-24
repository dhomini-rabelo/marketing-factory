import { ID } from '@domain/base'
import { XCompetitorData } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import { XRound } from '@domain/competitor-analysis/enterprise/entities/x-round'
import { XRoundDocument } from '@domain/competitor-analysis/enterprise/entities/x-round-document'

export type XSaveResult = { wasCreated: boolean }

export abstract class XRoundRepository {
  abstract createRound(round: XRound): Promise<XRound>
  abstract findRound(input: { projectId: ID; roundId: ID }): Promise<XRound | null>
  abstract listRounds(projectId: ID): Promise<XRound[]>
  abstract saveCompetitor(competitor: XCompetitorData): Promise<XSaveResult>
  abstract findCompetitor(input: {
    roundId: ID
    normalizedName: string
  }): Promise<XCompetitorData | null>
  abstract listCompetitors(roundId: ID): Promise<XCompetitorData[]>
  abstract saveDocument(document: XRoundDocument): Promise<XSaveResult>
  abstract listDocuments(roundId: ID): Promise<XRoundDocument[]>
}
