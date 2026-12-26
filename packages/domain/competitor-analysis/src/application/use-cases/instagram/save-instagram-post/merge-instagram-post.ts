import type { InstagramTopicDelivery } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-post/instagram-post-delivery'
import {
  keepLatestReading,
  keepReasonsOfEmptyFields,
  mergeMeasuredFields,
} from '@domain/competitor-analysis/application/utils/merge-measured-fields'
import {
  SPEECH_FIELD,
  readMeasuredFields,
} from '@domain/competitor-analysis/application/validation/instagram-post'
import type {
  InstagramPost,
  InstagramPostTopic,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'

export function mergeInstagramPost(
  stored: InstagramPost | null,
  incoming: InstagramPost,
): { post: InstagramPost; conflictingFields: string[] } {
  const { post, conflictingFields } = stored
    ? completeStoredPost(stored, incoming)
    : { post: incoming, conflictingFields: [] }
  const notMeasured = keepReasonsOfEmptyFields({
    fields: readMeasuredFields(post),
    storedReasons: stored?.notMeasured ?? {},
    incomingReasons: incoming.notMeasured,
  })

  return { post: { ...post, notMeasured }, conflictingFields }
}

export function dropUnexpectedReasons(input: {
  post: InstagramPost
  isCompetitorAccount: boolean
}): InstagramPost {
  const { post, isCompetitorAccount } = input

  if (isCompetitorAccount) {
    return post
  }

  const { [SPEECH_FIELD]: _speechReason, ...notMeasured } = post.notMeasured

  return { ...post, notMeasured }
}

export function mergeInstagramPostTopics(input: {
  stored: InstagramPostTopic[]
  delivered: InstagramTopicDelivery[]
  post: InstagramPost
}): { topics: InstagramPostTopic[]; conflictingFields: string[] } {
  const { collectionId, code } = input.post
  const topics = [...input.stored]
  const conflictingFields: string[] = []

  input.delivered.forEach((delivered, position) => {
    const known = topics.find((topic) => topic.topic === delivered.topic)

    if (!known) {
      topics.push({ ...delivered, collectionId, code })
    } else if (known.confirmed !== delivered.confirmed) {
      conflictingFields.push(`topics[${position}].confirmed`)
    }
  })

  return { topics, conflictingFields }
}

function completeStoredPost(stored: InstagramPost, incoming: InstagramPost) {
  const identity = mergeMeasuredFields({
    stored: readIdentity(stored),
    incoming: readIdentity(incoming),
  })
  const { followers, publicPageViews, likes, comments, ...fixedFacts } = incoming.facts
  const facts = mergeMeasuredFields({ stored: stored.facts, incoming: fixedFacts })
  const claudeReading = mergeMeasuredFields({
    stored: stored.claudeReading,
    incoming: incoming.claudeReading,
  })
  const latestFollowers = keepLatestReading(
    { value: stored.facts.followers, readAt: stored.followersReadAt },
    { value: followers, readAt: incoming.followersReadAt },
  )
  const latestViews = keepLatestReading(
    { value: stored.facts.publicPageViews, readAt: stored.publicPageViewsReadAt },
    { value: publicPageViews, readAt: incoming.publicPageViewsReadAt },
  )
  const latestLikes = keepLatestReading(
    { value: stored.facts.likes, readAt: stored.likesReadAt },
    { value: likes, readAt: incoming.likesReadAt },
  )
  const latestComments = keepLatestReading(
    { value: stored.facts.comments, readAt: stored.commentsReadAt },
    { value: comments, readAt: incoming.commentsReadAt },
  )
  const post: InstagramPost = {
    ...stored,
    ...identity.merged,
    unavailableSince: stored.unavailableSince ?? incoming.unavailableSince,
    facts: {
      ...facts.merged,
      followers: latestFollowers.value,
      publicPageViews: latestViews.value,
      likes: latestLikes.value,
      comments: latestComments.value,
    },
    claudeReading: claudeReading.merged,
    followersReadAt: latestFollowers.readAt,
    publicPageViewsReadAt: latestViews.readAt,
    likesReadAt: latestLikes.readAt,
    commentsReadAt: latestComments.readAt,
  }

  return {
    post,
    conflictingFields: [
      ...identity.conflictingFields,
      ...facts.conflictingFields.map((field) => `facts.${field}`),
      ...claudeReading.conflictingFields.map((field) => `claudeReading.${field}`),
    ],
  }
}

function readIdentity(post: InstagramPost) {
  const { account, accountType, language, publishedAt, publishedAtSource, format } = post

  return { account, accountType, language, publishedAt, publishedAtSource, format }
}
