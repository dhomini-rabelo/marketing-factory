import type {
  InstagramDescribedPost,
  InstagramLibrary,
  InstagramPostMetrics,
  InstagramTopic,
  InstagramTopicSummary,
} from '@domain/competitor-analysis'
import {
  InstagramPostHttp,
  InstagramPostPresenter,
} from '@infra/http/presenters/instagram-post-presenter'

type InstagramMeasuredNumberHttp = {
  value: number | null
  readAt: string | null
  reason: string | null
}

type InstagramDescribedFactsHttp = Omit<InstagramPostHttp['facts'], 'followers' | 'publicPageViews'>

export type InstagramDescribedPostHttp = Omit<InstagramPostHttp, 'facts'> &
  InstagramPostMetrics & {
    facts: InstagramDescribedFactsHttp
    publicPageViews: InstagramMeasuredNumberHttp
    followers: InstagramMeasuredNumberHttp & { source: string }
    videoTabViews: InstagramMeasuredNumberHttp & { handle: string | null }
  }

export type InstagramLibraryPostHttp = Omit<InstagramDescribedPostHttp, 'facts' | 'topics'> & {
  facts: Omit<InstagramDescribedFactsHttp, 'speech'>
  topics: InstagramTopic[]
}

export type InstagramLibraryHttp = {
  collectionId: string
  totalPosts: number
  topicOrder: InstagramTopic[]
  topics: InstagramTopicSummary[]
  posts: InstagramLibraryPostHttp[]
}

export class InstagramLibraryPresenter {
  static toHttp({
    collectionId,
    totalPosts,
    topicOrder,
    topics,
    posts,
  }: InstagramLibrary): InstagramLibraryHttp {
    return {
      collectionId: collectionId.toString(),
      totalPosts,
      topicOrder,
      topics,
      posts: posts.map((post) => InstagramLibraryPresenter.toLibraryPostHttp(post)),
    }
  }

  static toPostHttp(described: InstagramDescribedPost): InstagramDescribedPostHttp {
    const { post, metrics, videoTabViews } = described
    const { facts, ...saved } = InstagramPostPresenter.toHttp(described)
    const { followers, publicPageViews, ...otherFacts } = facts

    return {
      ...saved,
      ...metrics,
      facts: otherFacts,
      publicPageViews: {
        value: publicPageViews,
        readAt: post.publicPageViewsReadAt?.toISOString() ?? null,
        reason: post.notMeasured['facts.publicPageViews'] ?? null,
      },
      followers: {
        value: followers,
        readAt: post.followersReadAt?.toISOString() ?? null,
        source: post.link,
        reason: post.notMeasured['facts.followers'] ?? null,
      },
      videoTabViews: {
        ...videoTabViews,
        readAt: videoTabViews.readAt?.toISOString() ?? null,
      },
    }
  }

  private static toLibraryPostHttp(described: InstagramDescribedPost): InstagramLibraryPostHttp {
    const { facts, topics, ...post } = InstagramLibraryPresenter.toPostHttp(described)
    const { speech: _speech, ...factsWithoutSpeech } = facts

    return {
      ...post,
      facts: factsWithoutSpeech,
      topics: topics.filter(({ confirmed }) => confirmed).map(({ topic }) => topic),
    }
  }
}
