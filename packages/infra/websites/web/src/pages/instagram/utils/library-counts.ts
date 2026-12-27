import type { Competitor } from '@/api/models/competitor'
import {
  InstagramAccountType,
  InstagramLanguage,
  type InstagramLibrary,
  type InstagramLibraryPost,
  type InstagramLink,
  InstagramLinkOrigin,
  type InstagramProfile,
  type InstagramTopicSummary,
} from '@/api/models/instagram'
import { findLatestReadAt } from './post-filters'
import { isWatched } from './post-labels'

export type LibraryCounts = {
  posts: number
  watchedVideos: number
  themesWithPosts: number
  themes: number
  portuguese: number
  english: number
  latestReadAt: string | null
}

export type OutOfLibraryCounts = {
  total: number
  watchedOffTopic: number
  captionOffTopic: number
}

export type CreatorLanguageCounts = {
  portuguese: number
  english: number
  other: number
  unmeasured: number
}

export type CompetitorCounts = {
  measured: number
  total: number
}

export const NO_CONFIRMED_COMPETITOR =
  'não medido: nenhuma conta de concorrente foi confirmada nesta coleta'

export function countLibrary(library: InstagramLibrary): LibraryCounts {
  const { posts, topics, totalPosts } = library
  const countByLanguage = (language: InstagramLanguage) =>
    posts.filter((post) => post.language === language).length

  return {
    posts: totalPosts,
    watchedVideos: posts.filter(isWatched).length,
    themesWithPosts: topics.filter((topic) => topic.posts > 0).length,
    themes: topics.length,
    portuguese: countByLanguage(InstagramLanguage.PORTUGUESE),
    english: countByLanguage(InstagramLanguage.ENGLISH),
    latestReadAt: findLatestReadAt(posts),
  }
}

export function countOutOfLibrary(topics: InstagramTopicSummary[]): OutOfLibraryCounts {
  const total = topics.reduce((sum, topic) => sum + topic.discarded, 0)
  const watchedOffTopic = topics.reduce((sum, topic) => sum + topic.discardedAfterWatching, 0)

  return { total, watchedOffTopic, captionOffTopic: total - watchedOffTopic }
}

export function describeOutReasons(counts: OutOfLibraryCounts): string | null {
  const reasons = [
    { reason: 'visto e fora do tema', count: counts.watchedOffTopic },
    { reason: 'fora do tema pela legenda', count: counts.captionOffTopic },
  ]
    .filter(({ count }) => count > 0)
    .sort((first, second) => second.count - first.count)

  return reasons.length === 0
    ? null
    : reasons.map(({ reason, count }) => `${reason} (${count})`).join(' · ')
}

type MeasuredCompetitorsInput = {
  competitors: Competitor[]
  profiles: InstagramProfile[]
  posts: InstagramLibraryPost[]
}

export function countMeasuredCompetitors({
  competitors,
  profiles,
  posts,
}: MeasuredCompetitorsInput): CompetitorCounts | null {
  const hasConfirmedAccount = profiles.some((profile) => profile.competitorId !== null)
  if (!hasConfirmedAccount) return null
  const measuredAccounts = new Set(
    posts.filter((post) => post.publicPageViews.value !== null).map((post) => post.account),
  )
  const correct = competitors.filter((competitor) => !competitor.incorrect)
  const measured = correct.filter((competitor) =>
    profiles.some(
      (profile) =>
        profile.competitorId === competitor.id && measuredAccounts.has(profile.handle),
    ),
  )

  return { measured: measured.length, total: correct.length }
}

export function countCreatorsByLanguage(
  posts: InstagramLibraryPost[],
): CreatorLanguageCounts | null {
  const languageByAccount = new Map<string, InstagramLanguage | null>()
  for (const post of posts) {
    if (post.accountType !== InstagramAccountType.CREATOR || !post.account) continue
    languageByAccount.set(post.account, languageByAccount.get(post.account) ?? post.language)
  }
  if (languageByAccount.size === 0) return null
  const languages = [...languageByAccount.values()]
  const count = (language: InstagramLanguage | null) =>
    languages.filter((other) => other === language).length

  return {
    portuguese: count(InstagramLanguage.PORTUGUESE),
    english: count(InstagramLanguage.ENGLISH),
    other: count(InstagramLanguage.OTHER),
    unmeasured: count(null),
  }
}

type CreatorTabsInput = {
  links: InstagramLink[]
  profiles: InstagramProfile[]
}

export function listReadCreatorTabs({ links, profiles }: CreatorTabsInput): string[] {
  const competitorAccounts = new Set(
    profiles.filter((profile) => profile.competitorId !== null).map((profile) => profile.handle),
  )
  const tabAccounts = links
    .filter((link) => link.origin === InstagramLinkOrigin.VIDEO_TAB)
    .map((link) => link.source)

  return [...new Set(tabAccounts)].filter((account) => !competitorAccounts.has(account))
}
