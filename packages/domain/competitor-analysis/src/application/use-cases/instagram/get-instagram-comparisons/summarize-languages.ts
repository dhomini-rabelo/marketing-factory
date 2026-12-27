import type {
  InstagramComparisons,
  InstagramLanguageRow,
  InstagramLanguageSummary,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-comparisons'
import {
  type InstagramComparablePost,
  isBrandPost,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'
import { sortByBestResult } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/sort-by-best-result'
import { InstagramFormat } from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import {
  InstagramTone,
  InstagramVideoKind,
  InstagramWhoAppears,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'

const SUMMARIZED_LANGUAGES = [InstagramLanguage.PORTUGUESE, InstagramLanguage.ENGLISH] as const

export function summarizeLanguages(
  posts: InstagramComparablePost[],
): InstagramComparisons['languages'] {
  return SUMMARIZED_LANGUAGES.map((language) =>
    summarizeLanguage(
      language,
      posts.filter(({ post }) => post.language === language),
    ),
  )
}

function summarizeLanguage(
  language: InstagramLanguageSummary['language'],
  posts: InstagramComparablePost[],
): InstagramLanguageSummary {
  const watched = posts.filter((post) => post.isWatchedVideo)
  const brandPosts = posts.filter(isBrandPost)

  return {
    language,
    readPosts: posts.length,
    watchedVideos: watched.length,
    brandPosts: brandPosts.length,
    rows: [
      ...countOptions({
        kind: 'format',
        options: Object.values(InstagramFormat),
        posts: brandPosts,
        read: ({ post }) => post.format,
      }),
      ...countOptions({
        kind: 'tone',
        options: Object.values(InstagramTone),
        posts: watched,
        read: ({ post }) => post.claudeReading.tone,
      }),
      ...countOptions({
        kind: 'video-kind',
        options: Object.values(InstagramVideoKind),
        posts: watched,
        read: ({ post }) => post.claudeReading.videoKind,
      }),
      ...countOptions({
        kind: 'who-appears',
        options: Object.values(InstagramWhoAppears),
        posts: watched,
        read: ({ post }) => post.claudeReading.whoAppears,
      }),
    ],
  }
}

function countOptions({
  kind,
  options,
  posts,
  read,
}: {
  kind: InstagramLanguageRow['kind']
  options: string[]
  posts: InstagramComparablePost[]
  read: (post: InstagramComparablePost) => string | null
}): InstagramLanguageRow[] {
  const total = posts.filter((post) => read(post) !== null).length

  return options.flatMap((option) => {
    const matching = sortByBestResult(posts.filter((post) => read(post) === option))

    if (matching.length === 0) {
      return []
    }

    const { code, link } = matching[0].post

    return [{ kind, option, count: matching.length, total, example: { code, link } }]
  })
}
