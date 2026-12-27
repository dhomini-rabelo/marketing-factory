import { calculateTypicalTimesNormal } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/calculate-typical-times-normal'
import type {
  InstagramComparisons,
  InstagramProductGroup,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-comparisons'
import {
  type InstagramComparablePost,
  isComparableBrandVideo,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'
import { calculateMedian } from '@domain/competitor-analysis/application/utils/calculate-median'
import { normalizeInstagramHandle } from '@domain/competitor-analysis/application/utils/normalize-instagram-handle'
import type { InstagramCommentReading } from '@domain/competitor-analysis/enterprise/entities/instagram-comment-reading'
import { InstagramProductMoment } from '@domain/competitor-analysis/enterprise/entities/instagram-post'

const MINIMUM_MEASURED_VIDEOS = 5
const MINIMUM_READ_COMMENTS = 20
const VIEWS_BASE = 1000

export function compareProductMoments({
  posts,
  readings,
}: {
  posts: InstagramComparablePost[]
  readings: InstagramCommentReading[]
}): InstagramComparisons['product'] {
  const watched = posts.filter((post) => post.isWatchedVideo)

  return {
    groups: Object.values(InstagramProductMoment).map((productMoment) =>
      buildGroup({
        productMoment,
        posts: watched.filter(({ post }) => post.claudeReading.productMoment === productMoment),
        readings,
      }),
    ),
    unclassifiedVideos: watched.filter(({ post }) => post.claudeReading.productMoment === null)
      .length,
  }
}

function buildGroup({
  productMoment,
  posts,
  readings,
}: {
  productMoment: InstagramProductMoment
  posts: InstagramComparablePost[]
  readings: InstagramCommentReading[]
}): InstagramProductGroup {
  const videos = posts.map(({ post }) => post.code)
  const commentRates = posts.flatMap(readCommentRate)

  return {
    productMoment,
    videos,
    accounts: countAccounts(posts),
    typicalTimesNormal: calculateTypicalTimesNormal(posts),
    comparableVideos: posts.filter(isComparableBrandVideo).length,
    commentsPerThousandViews:
      commentRates.length < MINIMUM_MEASURED_VIDEOS ? null : calculateMedian(commentRates),
    measuredCommentVideos: commentRates.length,
    toolComments: countToolComments(readings.filter((reading) => videos.includes(reading.code))),
  }
}

function countAccounts(posts: InstagramComparablePost[]): number {
  const accounts = posts.flatMap(({ post }) =>
    post.account === null ? [] : [normalizeInstagramHandle(post.account)],
  )

  return new Set(accounts).size
}

function readCommentRate({ post }: InstagramComparablePost): number[] {
  const { comments, publicPageViews } = post.facts

  return comments === null || publicPageViews === null || publicPageViews === 0
    ? []
    : [(comments * VIEWS_BASE) / publicPageViews]
}

function countToolComments(
  readings: InstagramCommentReading[],
): InstagramProductGroup['toolComments'] {
  const comments = readings.flatMap((reading) => reading.comments ?? [])
  const count = comments.filter((comment) => comment.toolMentioned !== null).length
  const read = comments.length

  return { count, read, share: read < MINIMUM_READ_COMMENTS ? null : count / read }
}
