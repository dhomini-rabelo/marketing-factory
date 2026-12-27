import { ID, UseCase, createID } from '@domain/base'
import { InstagramPartAlreadySavedError } from '@domain/competitor-analysis/application/errors/instagram-part-already-saved-error'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import { buildInstagramExternalPage } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-external-page/build-instagram-external-page'
import type { InstagramExternalPageDelivery } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-external-page/instagram-external-page-delivery'
import { mergeInstagramExternalPage } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-external-page/merge-instagram-external-page'
import {
  checkInstagramExternalFactBrands,
  validateInstagramExternalPage,
  validateInstagramExternalPageDelivery,
} from '@domain/competitor-analysis/application/validation/instagram-external-page'
import type {
  InstagramExternalFact,
  InstagramExternalPage,
} from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

interface Payload {
  projectId: string
  collectionId: string
  delivery: InstagramExternalPageDelivery
}

type Response = { page: InstagramExternalPage; wasCreated: boolean }

export class SaveInstagramExternalPageUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      'project' | 'competitor' | 'instagramCollection' | 'instagramExternalPage'
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })
    const delivered = buildInstagramExternalPage({
      collectionId: collection.id,
      delivery: payload.delivery,
    })

    validateInstagramExternalPageDelivery(delivered)
    await this.checkBrands({ projectId, facts: delivered.facts })

    return this.savePage(delivered)
  }

  private async checkBrands(input: {
    projectId: ID
    facts: InstagramExternalFact[]
  }): Promise<void> {
    const competitors = await this.repos.competitor.listByProject(input.projectId)

    checkInstagramExternalFactBrands({
      facts: input.facts,
      competitorIds: competitors.map((competitor) => competitor.id.toValue()),
    })
  }

  private async savePage(delivered: InstagramExternalPage): Promise<Response> {
    const stored = await this.repos.instagramExternalPage.find(delivered)
    const { page, conflictingFields } = mergeInstagramExternalPage(stored, delivered)

    if (conflictingFields.length > 0) {
      throw new InstagramPartAlreadySavedError(conflictingFields)
    }

    const otherPages = await this.listOtherPages(delivered.collectionId, delivered.url)

    validateInstagramExternalPage({ page, delivered, otherPages })
    await this.repos.instagramExternalPage.save(page)

    return { page, wasCreated: !stored }
  }

  private async listOtherPages(collectionId: ID, url: string): Promise<InstagramExternalPage[]> {
    const pages = await this.repos.instagramExternalPage.list(collectionId)

    return pages.filter((page) => page.url !== url)
  }
}
