import { XOpening, XPostSource, type XPost } from '@/api/models/x-competitor'
import type { XCompetitor } from '@/api/models/x'
import { XIndicatorNote, type XIndicator, type XPostIndicator } from '@/api/models/x-indicators'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { X_SETTLING_DAYS } from '@/pages/x/utils/x-posts'

export type XOpeningMetric = 'yield' | 'posts' | 'share' | 'bestPresence' | 'bookmarks'

export type XOpeningRow = {
  opening: XOpening
  yieldValue: number | null
  isHighlightable: boolean
}

export type XOpeningPosts = {
  competitorName: string
  posts: XPost[]
}

type XOpeningPostsInput = {
  competitors: XCompetitor[]
  postIndicators: XPostIndicator[]
}

const NORMAL_YIELD = 1

export const X_OPENING_POSTS_LABEL = `Recentes, ${X_SETTLING_DAYS}+ dias`

export function buildXOpeningKey(opening: XOpening, metric: XOpeningMetric): string {
  return `all/group/opening/${opening}/${metric}`
}

export function listXOpeningRows(indicators: XIndicator[]): XOpeningRow[] {
  const find = (opening: XOpening, metric: XOpeningMetric) =>
    indicators.find((item) => item.key === buildXOpeningKey(opening, metric))

  return Object.values(XOpening)
    .filter((opening) =>
      (['posts', 'bestPresence'] as const).some((metric) => (find(opening, metric)?.value ?? 0) > 0),
    )
    .map((opening) => {
      const indicator = find(opening, 'yield')

      return {
        opening,
        yieldValue: indicator?.value ?? null,
        isHighlightable: indicator?.note !== XIndicatorNote.FEW_POSTS,
      }
    })
    .sort((first, second) => (second.yieldValue ?? -1) - (first.yieldValue ?? -1))
}

export function findXRepeatingCompetitors(input: {
  indicators: XIndicator[]
  competitorNames: string[]
  opening: XOpening
}): string[] {
  return input.competitorNames.filter((name) => {
    const key = buildXCompetitorKey(name, `group/opening/${input.opening}/yield`)
    const indicator = input.indicators.find((item) => item.key === key)

    return (
      (indicator?.value ?? 0) > NORMAL_YIELD && indicator?.note !== XIndicatorNote.FEW_POSTS
    )
  })
}

export function listXEnteringPosts({
  competitors,
  postIndicators,
}: XOpeningPostsInput): XOpeningPosts[] {
  return competitors.flatMap((competitor) => {
    const indicatorByUrl = new Map(
      postIndicators
        .filter((item) => item.competitor === competitor.name)
        .map((item) => [item.url, item]),
    )
    const posts = competitor.posts
      .filter(
        (post) =>
          !post.isRepost &&
          (post.source === XPostSource.RECENT || indicatorByUrl.get(post.url)?.amongStrongest),
      )
      .sort(
        (first, second) =>
          (indicatorByUrl.get(second.url)?.multiple ?? -1) -
          (indicatorByUrl.get(first.url)?.multiple ?? -1),
      )

    return posts.length > 0 ? [{ competitorName: competitor.name, posts }] : []
  })
}

export function describeXEnteringPosts(entering: XOpeningPosts[]): string {
  const postCount = entering.reduce((total, group) => total + group.posts.length, 0)
  const postsText = postCount === 1 ? '1 post' : `${postCount} posts`
  const criteria =
    postCount === 1 ? 'recente ou entre os mais fortes' : 'recentes ou entre os mais fortes'

  if (entering.length === 1) {
    return `${postsText}, ${criteria} · 1 conta: ainda não dá para falar do mercado`
  }

  return `${postsText} de ${entering.length} contas, ${criteria}`
}
