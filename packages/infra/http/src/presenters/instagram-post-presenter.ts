import type {
  InstagramPost,
  InstagramPostFacts,
  InstagramPostState,
  InstagramPostTopic,
} from '@domain/competitor-analysis'

export type InstagramPostHttp = Pick<
  InstagramPost,
  | 'code'
  | 'link'
  | 'account'
  | 'accountType'
  | 'language'
  | 'publishedAtSource'
  | 'format'
  | 'claudeReading'
  | 'notMeasured'
> & {
  publishedAt: string
  readAt: string
  unavailableSince: string | null
  topics: Omit<InstagramPostTopic, 'collectionId' | 'code'>[]
  facts: InstagramPostFacts & {
    likesReadAt: string | null
    commentsReadAt: string | null
  }
}

export class InstagramPostPresenter {
  static toHttp({ post, topics }: InstagramPostState): InstagramPostHttp {
    return {
      code: post.code,
      link: post.link,
      account: post.account,
      accountType: post.accountType,
      language: post.language,
      publishedAt: post.publishedAt.toISOString(),
      publishedAtSource: post.publishedAtSource,
      format: post.format,
      readAt: post.readAt.toISOString(),
      unavailableSince: post.unavailableSince?.toISOString() ?? null,
      topics: topics.map(({ topic, confirmed, reason, origin, source }) => ({
        topic,
        confirmed,
        reason,
        origin,
        source,
      })),
      facts: {
        ...post.facts,
        likesReadAt: post.likesReadAt?.toISOString() ?? null,
        commentsReadAt: post.commentsReadAt?.toISOString() ?? null,
      },
      claudeReading: post.claudeReading,
      notMeasured: post.notMeasured,
    }
  }
}
