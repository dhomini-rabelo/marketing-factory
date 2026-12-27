import type {
  InstagramSheetOpening,
  InstagramSheetPost,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-brand-sheet/instagram-brand-sheet'
import { normalizeInstagramHandle } from '@domain/competitor-analysis/application/utils/normalize-instagram-handle'
import { removeRepeated } from '@domain/competitor-analysis/application/utils/remove-repeated'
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
  const accounts = input.accounts.map(normalizeInstagramHandle)
  const isOwn = (post: InstagramPost) =>
    post.account !== null && accounts.includes(normalizeInstagramHandle(post.account))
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
  const count = Math.max(...openingTypes.map(countOf))
  const mostUsed = removeRepeated(openingTypes).filter(
    (openingType) => countOf(openingType) === count,
  )

  return { openingType: mostUsed.length === 1 ? mostUsed[0] : null, count, watched }
}
