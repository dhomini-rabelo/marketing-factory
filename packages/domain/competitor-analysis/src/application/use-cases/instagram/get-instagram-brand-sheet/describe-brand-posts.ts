import type {
  InstagramSheetOpening,
  InstagramSheetPost,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-brand-sheet/instagram-brand-sheet'
import { normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'
import { InstagramFormat } from '@domain/competitor-analysis/enterprise/entities/instagram-link'
import type { InstagramPost } from '@domain/competitor-analysis/enterprise/entities/instagram-post'

const MINIMUM_WATCHED_VIDEOS = 5

export function selectBrandPosts(input: {
  posts: InstagramPost[]
  accounts: string[]
  competitorName: string
}): { own: InstagramPost[]; mentioning: InstagramPost[] } {
  const name = normalizeCompetitorName(input.competitorName)
  const isOwn = (post: InstagramPost) =>
    post.account !== null && input.accounts.includes(post.account)
  const doesMentionBrand = (post: InstagramPost) =>
    post.facts.mentionedBrands?.some((brand) => normalizeCompetitorName(brand) === name) ?? false
  const newestFirst = [...input.posts].sort(
    (left, right) => right.publishedAt.getTime() - left.publishedAt.getTime(),
  )

  return {
    own: newestFirst.filter(isOwn),
    mentioning: newestFirst.filter((post) => !isOwn(post) && doesMentionBrand(post)),
  }
}

export function toSheetPost(post: InstagramPost): InstagramSheetPost {
  return {
    code: post.code,
    link: post.link,
    account: post.account,
    publishedAt: post.publishedAt,
    views: post.facts.publicPageViews,
  }
}

export function describeBrandOpening(posts: InstagramPost[]): InstagramSheetOpening {
  const openingTypes = posts.flatMap((post) =>
    post.format === InstagramFormat.VIDEO && post.claudeReading.openingType !== null
      ? [post.claudeReading.openingType]
      : [],
  )
  const watched = openingTypes.length

  if (watched < MINIMUM_WATCHED_VIDEOS) {
    return { openingType: null, count: 0, watched }
  }

  const countOf = (openingType: string) =>
    openingTypes.filter((other) => other === openingType).length
  const [mostUsed] = [...new Set(openingTypes)].sort(
    (left, right) => countOf(right) - countOf(left) || left.localeCompare(right),
  )

  return { openingType: mostUsed, count: countOf(mostUsed), watched }
}
