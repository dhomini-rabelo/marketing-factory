import type { InstagramPostState } from '@domain/competitor-analysis/application/repositories/instagram-post'
import { calculateMedian } from '@domain/competitor-analysis/application/utils/calculate-median'
import type { InstagramHashtag } from '@domain/competitor-analysis/enterprise/entities/instagram-hashtag'
import {
  InstagramPost,
  InstagramPostTopic,
  InstagramTopicOrigin,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import {
  InstagramLanguage,
  InstagramProfile,
} from '@domain/competitor-analysis/enterprise/entities/instagram-profile'
import {
  InstagramTopic,
  InstagramTypicalViewsReason,
} from '@domain/competitor-analysis/enterprise/entities/instagram-topic'

const MINIMUM_POSTS = 5

export type InstagramLanguageCount = {
  pt: number
  en: number
}

type TypicalViews = {
  typicalViews: number | null
  typicalViewsReason: InstagramTypicalViewsReason | null
}

export type InstagramTopicSummary = TypicalViews & {
  topic: InstagramTopic
  posts: number
  accounts: number
  byLanguage: InstagramLanguageCount
  checkedByLanguage: InstagramLanguageCount
  discarded: number
}

interface Input {
  topic: InstagramTopic
  posts: InstagramPostState[]
  hashtags: InstagramHashtag[]
  profiles: InstagramProfile[]
}

type CheckedPost = {
  state: InstagramPostState
  entry: InstagramPostTopic
}

export function summarizeTopic(input: Input): InstagramTopicSummary {
  const checked = readCheckedPosts(input)
  const confirmed = checked.filter(({ entry }) => entry.confirmed).map(({ state }) => state.post)

  return {
    topic: input.topic,
    posts: confirmed.length,
    accounts: countAccounts(confirmed),
    byLanguage: countLanguages(confirmed.map((post) => post.language)),
    checkedByLanguage: countLanguages(checked.map(({ entry }) => findSearchLanguage(entry, input))),
    discarded: checked.filter(({ state }) => !hasConfirmedTopic(state)).length,
    ...calculateTypicalViews(confirmed),
  }
}

export function hasConfirmedTopic({ topics }: InstagramPostState): boolean {
  return topics.some((entry) => entry.confirmed)
}

function readCheckedPosts({ topic, posts }: Input): CheckedPost[] {
  return posts.flatMap((state) =>
    state.topics.filter((entry) => entry.topic === topic).map((entry) => ({ state, entry })),
  )
}

function countAccounts(posts: InstagramPost[]): number {
  const accounts = posts.flatMap((post) => (post.account === null ? [] : [post.account]))

  return new Set(accounts).size
}

function countLanguages(languages: (InstagramLanguage | null)[]): InstagramLanguageCount {
  const count = (wanted: InstagramLanguage) =>
    languages.filter((language) => language === wanted).length

  return { pt: count(InstagramLanguage.PORTUGUESE), en: count(InstagramLanguage.ENGLISH) }
}

function findSearchLanguage(
  { origin, source }: InstagramPostTopic,
  { hashtags, profiles }: Input,
): InstagramLanguage | null {
  if (origin === InstagramTopicOrigin.HASHTAG) {
    return hashtags.find((hashtag) => hashtag.tag === source)?.language ?? null
  }

  return profiles.find((profile) => profile.handle === source)?.language ?? null
}

function calculateTypicalViews(posts: InstagramPost[]): TypicalViews {
  if (posts.length < MINIMUM_POSTS) {
    return missingTypicalViews(InstagramTypicalViewsReason.FEWER_THAN_FIVE_POSTS)
  }

  const views = posts.flatMap(({ facts }) =>
    facts.publicPageViews === null ? [] : [facts.publicPageViews],
  )

  if (views.length < MINIMUM_POSTS) {
    return missingTypicalViews(InstagramTypicalViewsReason.FEWER_THAN_FIVE_MEASURED_POSTS)
  }

  return { typicalViews: calculateMedian(views), typicalViewsReason: null }
}

function missingTypicalViews(reason: InstagramTypicalViewsReason): TypicalViews {
  return { typicalViews: null, typicalViewsReason: reason }
}
