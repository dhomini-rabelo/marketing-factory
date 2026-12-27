import {
  type InstagramComparablePost,
  isComparableBrandVideo,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'
import { calculateMedian } from '@domain/competitor-analysis/application/utils/calculate-median'

const MINIMUM_COMPARABLE_VIDEOS = 5

export function calculateTypicalTimesNormal(posts: InstagramComparablePost[]): number | null {
  const values = posts.filter(isComparableBrandVideo).map((video) => video.timesNormal)

  return values.length < MINIMUM_COMPARABLE_VIDEOS ? null : calculateMedian(values)
}
