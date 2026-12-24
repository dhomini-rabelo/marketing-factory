import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { readXIndicatorsInput } from '@domain/competitor-analysis/application/use-cases/x/get-x-indicators/read-x-indicators-input'
import { resolveXRound } from '@domain/competitor-analysis/application/use-cases/x/resolve-x-round'
import { convertXSynthesis } from '@domain/competitor-analysis/application/use-cases/x/save-x-synthesis/convert-x-synthesis'
import { listXSynthesisReferences } from '@domain/competitor-analysis/application/use-cases/x/save-x-synthesis/list-x-synthesis-references'
import { buildXIndicators } from '@domain/competitor-analysis/application/utils/build-x-indicators/build-x-indicators'
import { validateXSynthesis } from '@domain/competitor-analysis/application/validation/x-synthesis/validate-x-synthesis'
import type { XSynthesisInput } from '@domain/competitor-analysis/application/validation/x-synthesis/x-synthesis-input'
import {
  XRoundDocument,
  XRoundDocumentKind,
  XSynthesisDocument,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

interface Payload {
  projectId: string
  roundId: string
  data: XSynthesisInput
}

type Response = {
  synthesis: XSynthesisDocument
  wasCreated: boolean
}

export class SaveXSynthesisUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'xRound'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)
    const round = await resolveXRound(this.repos, { projectId, roundId: payload.roundId })
    const { input } = await readXIndicatorsInput(this.repos, round)
    const { expectedCompetitors, competitors, documents } = input

    const data = convertXSynthesis({
      data: payload.data,
      expectedCompetitors,
      competitors,
      documents,
    })

    validateXSynthesis({
      data,
      references: listXSynthesisReferences({
        competitors,
        documents,
        indicators: buildXIndicators(input).indicators,
      }),
    })

    const synthesis = data as XSynthesisDocument
    const { wasCreated } = await this.repos.xRound.saveDocument(
      XRoundDocument.create({
        roundId: round.id,
        kind: XRoundDocumentKind.SYNTHESIS,
        data: synthesis,
        savedAt: new Date(),
      }),
    )

    return { synthesis, wasCreated }
  }
}
