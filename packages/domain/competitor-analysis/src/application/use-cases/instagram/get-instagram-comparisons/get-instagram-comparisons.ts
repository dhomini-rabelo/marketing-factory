import { ID, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { compareBestAgainstCommon } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/compare-best-against-common'
import { compareProductMoments } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/compare-product-moments'
import { findCrowdedItems } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/find-crowded-items'
import { findSubjectGaps } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/find-subject-gaps'
import type { InstagramComparisons } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-comparisons'
import {
  type InstagramComparablePost,
  selectComparablePosts,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'
import { summarizeLanguages } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/summarize-languages'
import { summarizeOpenings } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/summarize-openings'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'

interface Payload {
  projectId: string
  collectionId: string
}

type Response = { comparisons: InstagramComparisons }

export class GetInstagramComparisonsUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      | 'project'
      | 'competitor'
      | 'instagramCollection'
      | 'instagramSession'
      | 'instagramPost'
      | 'instagramCommentReading'
      | 'instagramExternalPage'
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })

    return { comparisons: await this.compare({ projectId, collectionId: collection.id }) }
  }

  private async compare({
    projectId,
    collectionId,
  }: {
    projectId: ID
    collectionId: ID
  }): Promise<InstagramComparisons> {
    const [states, links, profiles, competitors, readings, pages] = await Promise.all([
      this.repos.instagramPost.listPosts(collectionId),
      this.repos.instagramSession.listLinks(collectionId),
      this.repos.instagramSession.listProfiles(collectionId),
      this.repos.competitor.listByProject(projectId),
      this.repos.instagramCommentReading.list(collectionId),
      this.repos.instagramExternalPage.list(collectionId),
    ])
    const posts = selectComparablePosts({ states, links, profiles, competitors })

    return {
      collectionId,
      readAt: this.findLatestReading(posts),
      bestAgainstCommon: compareBestAgainstCommon(posts),
      openings: summarizeOpenings(posts),
      product: compareProductMoments({ posts, readings }),
      languages: summarizeLanguages(posts),
      subjects: {
        ...findSubjectGaps({ posts, readings, pages }),
        crowded: findCrowdedItems(posts),
      },
    }
  }

  private findLatestReading(posts: InstagramComparablePost[]): Date | null {
    return posts.reduce<Date | null>(
      (latest, { post }) => (latest === null || post.readAt > latest ? post.readAt : latest),
      null,
    )
  }
}
