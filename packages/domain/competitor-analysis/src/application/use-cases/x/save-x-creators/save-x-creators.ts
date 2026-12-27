import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { resolveXRound } from '@domain/competitor-analysis/application/use-cases/x/resolve-x-round'
import { convertXCreators } from '@domain/competitor-analysis/application/use-cases/x/save-x-creators/convert-x-creators'
import { listXSignalTopics } from '@domain/competitor-analysis/application/utils/list-x-signal-topics'
import { listXCompetitorHandles } from '@domain/competitor-analysis/application/utils/x-handles'
import { validateXCreators } from '@domain/competitor-analysis/application/validation/x-creators/validate-x-creators'
import {
  XCreatorsDocument,
  XRoundDocument,
  XRoundDocumentKind,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

interface Payload {
  projectId: string
  roundId: string
  data: XInput<XCreatorsDocument>
}

type Response = {
  document: XRoundDocument
  wasCreated: boolean
}

export class SaveXCreatorsUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'xRound'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)
    const round = await resolveXRound(this.repos, { projectId, roundId: payload.roundId })
    const competitors = await this.repos.xRound.listCompetitors(round.id)
    const documents = await this.repos.xRound.listDocuments(round.id)

    const data = convertXCreators({
      data: payload.data,
      keptHandles: listXCompetitorHandles(competitors.map((item) => item.props.data)),
    })

    validateXCreators({
      data,
      topicsInUse: listXSignalTopics({
        expectedCompetitors: round.props.expectedCompetitors,
        competitors,
        documents: documents.filter((item) => item.props.kind !== XRoundDocumentKind.CREATORS),
      }),
    })

    const document = XRoundDocument.create({
      roundId: round.id,
      kind: XRoundDocumentKind.CREATORS,
      data: data as XCreatorsDocument,
      savedAt: new Date(),
    })
    const { wasCreated } = await this.repos.xRound.saveDocument(document)

    return { document, wasCreated }
  }
}
