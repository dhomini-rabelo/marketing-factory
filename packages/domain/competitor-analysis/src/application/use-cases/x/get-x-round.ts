import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { resolveXRound } from '@domain/competitor-analysis/application/use-cases/x/resolve-x-round'
import {
  XRoundSummary,
  buildXRoundSummary,
} from '@domain/competitor-analysis/application/utils/build-x-round-summary'
import { orderXCompetitors } from '@domain/competitor-analysis/application/utils/order-x-competitors'
import { XCompetitorData } from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import {
  XCategoryDocument,
  XCreatorsDocument,
  XRoundDocumentKind,
  XSynthesisDocument,
  findXRoundDocument,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

interface Payload {
  projectId: string
  roundId: string
}

type Response = {
  summary: XRoundSummary
  competitors: XCompetitorData[]
  creators: XCreatorsDocument | null
  category: XCategoryDocument | null
  synthesis: XSynthesisDocument | null
}

export class GetXRoundUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'xRound'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)
    const round = await resolveXRound(this.repos, { projectId, roundId: payload.roundId })

    const competitors = await this.repos.xRound.listCompetitors(round.id)
    const documents = await this.repos.xRound.listDocuments(round.id)

    return {
      summary: buildXRoundSummary({ round, competitors, documents }),
      competitors: orderXCompetitors(round.props.expectedCompetitors, competitors),
      creators: findXRoundDocument(documents, XRoundDocumentKind.CREATORS)?.data ?? null,
      category: findXRoundDocument(documents, XRoundDocumentKind.CATEGORY)?.data ?? null,
      synthesis: findXRoundDocument(documents, XRoundDocumentKind.SYNTHESIS)?.data ?? null,
    }
  }
}
