import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  InstagramResolvedAnswer,
  resolveInstagramAnswer,
} from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-answers/resolve-instagram-answer'
import {
  InstagramMaterialRepos,
  loadInstagramMaterial,
} from '@domain/competitor-analysis/application/use-cases/instagram/load-instagram-material'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'

interface Payload {
  projectId: string
  collectionId: string
}

type Response = { answers: InstagramResolvedAnswer[] }

export class ListInstagramAnswersUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: InstagramMaterialRepos &
      Pick<CompetitorAnalysisRepos, 'project' | 'instagramCollection' | 'instagramAnswer'>,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })
    const [answers, material] = await Promise.all([
      this.repos.instagramAnswer.list(collection.id),
      loadInstagramMaterial(this.repos, collection.id),
    ])

    return { answers: answers.map((answer) => resolveInstagramAnswer(answer, material)) }
  }
}
