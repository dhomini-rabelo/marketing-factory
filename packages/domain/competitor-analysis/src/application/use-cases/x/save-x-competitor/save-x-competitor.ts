import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import type { XCompetitorInput } from '@domain/competitor-analysis/application/types/x-competitor-input'
import { findXExpectedCompetitor } from '@domain/competitor-analysis/application/use-cases/x/find-x-expected-competitor'
import { resolveXRound } from '@domain/competitor-analysis/application/use-cases/x/resolve-x-round'
import { convertXCompetitor } from '@domain/competitor-analysis/application/use-cases/x/save-x-competitor/convert-x-competitor'
import { fillXCompetitorDefaults } from '@domain/competitor-analysis/application/utils/fill-x-competitor-defaults'
import { listXSignalTopics } from '@domain/competitor-analysis/application/utils/list-x-signal-topics'
import { validateXCompetitor } from '@domain/competitor-analysis/application/validation/x-competitor/validate-x-competitor'
import {
  XCompetitorData,
  XCompetitorDocument,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

interface Payload {
  projectId: string
  roundId: string
  name: string
  data: XCompetitorInput
}

type Response = {
  competitor: XCompetitorData
  wasCreated: boolean
}

export class SaveXCompetitorUseCase implements UseCase<Payload, Response> {
  constructor(private readonly repos: Pick<CompetitorAnalysisRepos, 'project' | 'xRound'>) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)
    const round = await resolveXRound(this.repos, { projectId, roundId: payload.roundId })
    const expected = findXExpectedCompetitor(round, payload.name)
    const savedCompetitors = await this.repos.xRound.listCompetitors(round.id)
    const documents = await this.repos.xRound.listDocuments(round.id)

    const data = convertXCompetitor({
      data: fillXCompetitorDefaults(payload.data),
      savedDocuments: savedCompetitors.map((item) => item.props.data),
    })

    validateXCompetitor({
      data,
      topicsInUse: listXSignalTopics({
        expectedCompetitors: round.props.expectedCompetitors,
        competitors: savedCompetitors.filter(
          (item) => item.props.normalizedName !== expected.normalizedName,
        ),
        documents,
      }),
    })

    const competitor = XCompetitorData.create({
      roundId: round.id,
      name: expected.name,
      normalizedName: expected.normalizedName,
      data: data as XCompetitorDocument,
      savedAt: new Date(),
    })
    const { wasCreated } = await this.repos.xRound.saveCompetitor(competitor)

    return { competitor, wasCreated }
  }
}
