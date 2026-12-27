import type { TiktokPost } from '@/api/models/tiktok-round-data'
import { readPostSeconds } from '@/pages/channel/tiktok/utils/post-dates'
import { readViews } from '@/pages/channel/tiktok/utils/post-views'
import type { DatedPost } from '@/pages/channel/tiktok/utils/profile-reading'
import { isMissing } from '@/pages/channel/tiktok/utils/round-values'
import { compareViews } from '@/pages/channel/tiktok/utils/view-comparison'

export type PostGroupField = 'theme' | 'format'

export type PostGroup = {
  label: string
  posts: TiktokPost[]
  median: number | null
  example: TiktokPost
}

type LabeledPosts = { label: string; posts: TiktokPost[] }

function orderByViews<Item>(items: Item[], readPost: (item: Item) => TiktokPost): Item[] {
  return items
    .flatMap((item) => {
      const count = readViews(readPost(item).views)

      return count === null ? [] : [{ item, amount: count.amount }]
    })
    .sort((left, right) => right.amount - left.amount)
    .map((entry) => entry.item)
}

export function sortByViews(posts: DatedPost[]): DatedPost[] {
  return orderByViews(posts, (dated) => dated.post)
}

function pickExample(posts: TiktokPost[]): TiktokPost {
  const newestFirst = [...posts].sort(
    (left, right) => readPostSeconds(right.videoId) - readPostSeconds(left.videoId),
  )
  const [mostViewed] = orderByViews(newestFirst, (post) => post)

  return mostViewed ?? newestFirst[0]
}

function compareGroups(left: PostGroup, right: PostGroup): number {
  const byCount = right.posts.length - left.posts.length

  return byCount || (right.median ?? -1) - (left.median ?? -1)
}

export function groupPosts(
  posts: TiktokPost[],
  field: PostGroupField,
): { groups: PostGroup[]; unclassifiedTotal: number } {
  const labeled = new Map<string, LabeledPosts>()
  let unclassifiedTotal = 0

  for (const post of posts) {
    const statement = post[field]

    if (isMissing(statement)) {
      unclassifiedTotal += 1
      continue
    }

    const label = statement.text.trim()
    const key = label.toLocaleLowerCase('pt-BR')
    const group = labeled.get(key) ?? { label, posts: [] }

    group.posts.push(post)
    labeled.set(key, group)
  }

  const groups = [...labeled.values()]
    .map((group) => ({
      ...group,
      median: compareViews(group.posts).median,
      example: pickExample(group.posts),
    }))
    .sort(compareGroups)

  return { groups, unclassifiedTotal }
}
