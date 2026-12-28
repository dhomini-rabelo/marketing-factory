import type {
  InstagramDescribedPost,
  InstagramLibrary,
  InstagramListedPost,
  InstagramPostMetrics,
  InstagramPostWithComments,
  InstagramTopic,
  InstagramTopicSummary,
} from '@domain/competitor-analysis'
import {
  InstagramPostHttp,
  InstagramPostPresenter,
} from '@infra/http/presenters/instagram-post-presenter'
import {
  InstagramCommentReadingPresenter,
  InstagramPostCommentReadingHttp,
} from '@infra/http/presenters/instagram-comment-reading-presenter'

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

export type InstagramPostWithCommentsHttp = InstagramDescribedPostHttp & {
  commentReading: InstagramPostCommentReadingHttp | null
}

export type InstagramLibraryPostHttp = Omit<InstagramDescribedPostHttp, 'facts' | 'topics'> & {
  readCommentsCount: number | null
  facts: Omit<InstagramDescribedFactsHttp, 'speech'>
  topics: InstagramTopic[]
}

export type InstagramUnconfirmedPostHttp = InstagramLibraryPostHttp & {
  topicChecks: Omit<InstagramPostHttp['topics'][number], 'confirmed' | 'origin' | 'source'>[]
}

export type InstagramLibraryHttp = {
  collectionId: string
  totalPosts: number
  topicOrder: InstagramTopic[]
  topics: InstagramTopicSummary[]
  posts: InstagramLibraryPostHttp[]
  postsWithoutConfirmedTopic: InstagramUnconfirmedPostHttp[]
}

export class InstagramLibraryPresenter {
  static toHttp({
    collectionId,
    totalPosts,
    topicOrder,
    topics,
    posts,
    postsWithoutConfirmedTopic,
  }: InstagramLibrary): InstagramLibraryHttp {
    return {
      collectionId: collectionId.toString(),
      totalPosts,
      topicOrder,
      topics,
      posts: posts.map((post) => InstagramLibraryPresenter.toLibraryPostHttp(post)),
      postsWithoutConfirmedTopic: postsWithoutConfirmedTopic.map((post) =>
        InstagramLibraryPresenter.toUnconfirmedPostHttp(post),
      ),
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

  static toPostWithCommentsHttp(described: InstagramPostWithComments): InstagramPostWithCommentsHttp {
    const { commentReading } = described

    return {
      ...InstagramLibraryPresenter.toPostHttp(described),
      commentReading: commentReading
        ? InstagramCommentReadingPresenter.toPostHttp(commentReading)
        : null,
    }
  }

  private static toUnconfirmedPostHttp(listed: InstagramListedPost): InstagramUnconfirmedPostHttp {
    return {
      ...InstagramLibraryPresenter.toLibraryPostHttp(listed),
      topicChecks: listed.topics.map(({ topic, reason }) => ({ topic, reason })),
    }
  }

  private static toLibraryPostHttp(listed: InstagramListedPost): InstagramLibraryPostHttp {
    const { facts, topics, ...post } = InstagramLibraryPresenter.toPostHttp(listed)
    const { speech: _speech, ...factsWithoutSpeech } = facts

    return {
      ...post,
      readCommentsCount: listed.readCommentsCount,
      facts: factsWithoutSpeech,
      topics: topics.filter(({ confirmed }) => confirmed).map(({ topic }) => topic),
    }
  }
}
