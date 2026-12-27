import { DangerErrors, DomainError, ID, UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { describeBrandComments } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-brand-sheet/describe-brand-comments'
import { describeBrandFollowers } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-brand-sheet/describe-brand-followers'
import { describeBrandOutside } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-brand-sheet/describe-brand-outside'
import {
  describeBrandOpening,
  selectBrandPosts,
  toSheetPost,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-brand-sheet/describe-brand-posts'
import type { InstagramBrandSheet } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-brand-sheet/instagram-brand-sheet'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import type { Competitor } from '@domain/competitor-analysis/enterprise/entities/competitor'

interface Payload {
  projectId: string
  collectionId: string
  competitorId: string
}

type Response = { sheet: InstagramBrandSheet }

export class GetInstagramBrandSheetUseCase implements UseCase<Payload, Response> {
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
    const competitor = await this.findCompetitor({ projectId, competitorId: payload.competitorId })

    return { sheet: await this.describeSheet({ collectionId: collection.id, competitor }) }
  }

  private async findCompetitor(input: {
    projectId: ID
    competitorId: string
  }): Promise<Competitor> {
    const competitors = await this.repos.competitor.listByProject(input.projectId)
    const competitor = competitors.find((item) => item.id.toValue() === input.competitorId)

    if (!competitor) {
      throw new DomainError({ code: 'COMPETITOR_NOT_FOUND', errorType: DangerErrors.NOT_FOUND })
    }

    return competitor
  }

  private async describeSheet(input: {
    collectionId: ID
    competitor: Competitor
  }): Promise<InstagramBrandSheet> {
    const { collectionId, competitor } = input
    const competitorId = competitor.id.toValue()
    const [profiles, states, readings, pages] = await Promise.all([
      this.repos.instagramSession.listProfiles(collectionId),
      this.repos.instagramPost.listPosts(collectionId),
      this.repos.instagramCommentReading.list(collectionId),
      this.repos.instagramExternalPage.list(collectionId),
    ])
    const brandProfiles = profiles.filter(
      (profile) => profile.competitorId?.toValue() === competitorId,
    )
    const accounts = brandProfiles.map((profile) => profile.handle)
    const posts = selectBrandPosts({
      posts: states.map((state) => state.post),
      accounts,
      competitorName: competitor.props.name,
    })

    return {
      competitor: { id: competitorId, name: competitor.props.name },
      accounts,
      followers: describeBrandFollowers({ profiles: brandProfiles, posts: posts.own }),
      posts: {
        own: posts.own.map(toSheetPost),
        mentioning: posts.mentioning.map(toSheetPost),
      },
      opening: describeBrandOpening(posts.own),
      comments: describeBrandComments({ readings, posts: posts.own }),
      outside: describeBrandOutside({ pages, competitorId }),
    }
  }
}
