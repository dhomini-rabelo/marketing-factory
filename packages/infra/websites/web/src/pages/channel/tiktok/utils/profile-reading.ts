import {
  TiktokAccountConfirmation,
  type TiktokPagesStudy,
  type TiktokPost,
  type TiktokProfile,
  type TiktokSavedPage,
} from '@/api/models/tiktok-round-data'
import {
  readInstantSeconds,
  readPostSeconds,
  toBrazilDay,
} from '@/pages/channel/tiktok/utils/post-dates'

export type DatedPost = { post: TiktokPost; publishedAt: number; day: number }

export type ProfileReading = {
  readAt: string
  readDay: number
  posts: DatedPost[]
  countedPosts: DatedPost[]
  isWholeProfileRead: boolean
  hasNoVideos: boolean
}

export function findPageReadAt(pages: TiktokSavedPage[], item: number): string | null {
  const latestFirst = pages
    .filter((page) => page.item === item)
    .map((page) => page.readAt)
    .sort((left, right) => readInstantSeconds(right) - readInstantSeconds(left))

  return latestFirst[0] ?? null
}

function datePost(post: TiktokPost): DatedPost {
  const publishedAt = readPostSeconds(post.videoId)

  return { post, publishedAt, day: toBrazilDay(publishedAt) }
}

function isPostOfAccount(post: TiktokPost, account: string | undefined): boolean {
  return post.account.toLowerCase() === account?.toLowerCase()
}

function dropOldPinnedPosts(latestFirst: DatedPost[]): DatedPost[] {
  const oldestUnpinned = latestFirst.filter((dated) => !dated.post.pinned).at(-1)

  if (oldestUnpinned === undefined) return latestFirst

  return latestFirst.filter(
    (dated) => !dated.post.pinned || dated.publishedAt >= oldestUnpinned.publishedAt,
  )
}

export function readProfile(study: TiktokPagesStudy, profile: TiktokProfile): ProfileReading | null {
  const readAt = findPageReadAt(study.pages, profile.item)
  const isAccountNotFound = profile.confirmation === TiktokAccountConfirmation.NOT_FOUND

  if (isAccountNotFound || readAt === null) return null

  const posts = study.posts
    .filter((post) => isPostOfAccount(post, profile.account) && post.seenIn.includes(profile.item))
    .map(datePost)
    .sort((left, right) => right.publishedAt - left.publishedAt)

  return {
    readAt,
    readDay: toBrazilDay(readInstantSeconds(readAt)),
    posts,
    countedPosts: dropOldPinnedPosts(posts),
    isWholeProfileRead: profile.videoTotal !== undefined && posts.length >= profile.videoTotal,
    hasNoVideos: profile.videoTotal === 0,
  }
}
