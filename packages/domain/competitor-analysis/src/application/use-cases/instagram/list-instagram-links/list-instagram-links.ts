import { createID, UseCase } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import {
  InstagramSelectedPost,
  selectPostsToRead,
} from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-links/select-posts-to-read'
import type { InstagramHashtag } from '@domain/competitor-analysis/enterprise/entities/instagram-hashtag'
import type { InstagramLink } from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import type { InstagramProfile } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import type {
  InstagramSession,
  InstagramUnmeasuredItem,
} from '@domain/competitor-analysis/enterprise/entities/instagram-session'

export type InstagramUnmeasuredEntry = InstagramUnmeasuredItem & {
  step: number
  session: number
}

export type InstagramCollectedLinks = {
  links: InstagramLink[]
  profiles: InstagramProfile[]
  hashtags: InstagramHashtag[]
  notMeasured: InstagramUnmeasuredEntry[]
  selected: InstagramSelectedPost[]
}

interface Payload {
  projectId: string
  collectionId: string
}

type Response = InstagramCollectedLinks

export class ListInstagramLinksUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      'project' | 'instagramCollection' | 'instagramSession'
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })
    const links = await this.repos.instagramSession.listLinks(collection.id)
    const profiles = await this.repos.instagramSession.listProfiles(collection.id)
    const hashtags = await this.repos.instagramSession.listHashtags(collection.id)
    const sessions = await this.repos.instagramSession.listSessions(collection.id)

    return {
      links: this.sortLinks(links),
      profiles: [...profiles].sort((left, right) => left.handle.localeCompare(right.handle)),
      hashtags: [...hashtags].sort((left, right) => left.tag.localeCompare(right.tag)),
      notMeasured: this.listUnmeasured(sessions),
      selected: selectPostsToRead({
        links,
        profiles,
        hashtags,
        collectionStartedAt: collection.props.startedAt,
      }),
    }
  }

  private sortLinks(links: InstagramLink[]): InstagramLink[] {
    return [...links].sort(
      (left, right) =>
        left.origin.localeCompare(right.origin) ||
        left.source.localeCompare(right.source) ||
        left.position - right.position ||
        left.code.localeCompare(right.code),
    )
  }

  private listUnmeasured(sessions: InstagramSession[]): InstagramUnmeasuredEntry[] {
    return sessions.flatMap(({ step, number, notMeasured }) =>
      notMeasured.map((entry) => ({ ...entry, step, session: number })),
    )
  }
}
