import { ID, UseCase, createID } from '@domain/base'
import type { InstagramPostState } from '@domain/competitor-analysis/application/repositories/instagram-post'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  InstagramDescribedCreator,
  describeInstagramCreator,
} from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-creators/describe-creator'
import {
  InstagramCreatorLanguageSummary,
  summarizeInstagramCreators,
} from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-creators/summarize-creators'
import { selectPostsToRead } from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-links/select-posts-to-read'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import { normalizeInstagramHandle } from '@domain/competitor-analysis/application/utils/normalize-instagram-handle'
import type { InstagramCreator } from '@domain/competitor-analysis/enterprise/entities/instagram-creator'
import {
  InstagramLink,
  InstagramLinkOrigin,
  InstagramSelectionReason,
} from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import type { InstagramProfile } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'

export type InstagramCreatorListing = {
  collectionId: ID
  creators: InstagramDescribedCreator[]
  summary: InstagramCreatorLanguageSummary[]
}

interface Payload {
  projectId: string
  collectionId: string
}

type Response = InstagramCreatorListing

export class ListInstagramCreatorsUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      | 'project'
      | 'instagramCollection'
      | 'instagramSession'
      | 'instagramPost'
      | 'instagramCreator'
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })
    const creators = await this.repos.instagramCreator.list(collection.id)
    const states = this.normalizeAccounts(
      await this.repos.instagramPost.listPosts(collection.id),
    )
    const links = this.normalizeTabSources(
      await this.repos.instagramSession.listLinks(collection.id),
    )
    const profiles = this.normalizeProfileHandles(
      await this.repos.instagramSession.listProfiles(collection.id),
    )
    const hashtags = await this.repos.instagramSession.listHashtags(collection.id)
    const selection = selectPostsToRead({
      links,
      profiles,
      hashtags,
      collectionStartedAt: collection.props.startedAt,
    })
    const listed = this.leaveCompetitorsOut(creators, profiles)
    const described = this.sortByHandle(listed).map((creator) =>
      describeInstagramCreator({
        creator,
        states,
        links,
        profiles,
        chosenCodes: this.readChosenCodes(selection, creator),
      }),
    )

    return {
      collectionId: collection.id,
      creators: described,
      summary: summarizeInstagramCreators(described),
    }
  }

  private normalizeAccounts(states: InstagramPostState[]): InstagramPostState[] {
    return states.map(({ post, topics }) => ({
      post: { ...post, account: post.account && normalizeInstagramHandle(post.account) },
      topics,
    }))
  }

  private normalizeTabSources(links: InstagramLink[]): InstagramLink[] {
    return links.map((link) =>
      link.origin === InstagramLinkOrigin.VIDEO_TAB
        ? { ...link, source: normalizeInstagramHandle(link.source) }
        : link,
    )
  }

  private normalizeProfileHandles(profiles: InstagramProfile[]): InstagramProfile[] {
    return profiles.map((profile) => ({
      ...profile,
      handle: normalizeInstagramHandle(profile.handle),
    }))
  }

  private leaveCompetitorsOut(
    creators: InstagramCreator[],
    profiles: InstagramProfile[],
  ): InstagramCreator[] {
    const competitorHandles = new Set(
      profiles.filter(({ competitorId }) => competitorId !== null).map(({ handle }) => handle),
    )

    return creators.filter(({ handle }) => !competitorHandles.has(handle))
  }

  private sortByHandle(creators: InstagramCreator[]): InstagramCreator[] {
    return [...creators].sort((left, right) => left.handle.localeCompare(right.handle))
  }

  private readChosenCodes(
    selection: ReturnType<typeof selectPostsToRead>,
    creator: InstagramCreator,
  ): Set<string> {
    const chosen = selection.filter(({ reasons }) =>
      reasons.some(
        ({ reason, source }) =>
          reason === InstagramSelectionReason.MOST_VIEWED_OF_CREATOR && source === creator.handle,
      ),
    )

    return new Set(chosen.map(({ code }) => code))
  }
}
