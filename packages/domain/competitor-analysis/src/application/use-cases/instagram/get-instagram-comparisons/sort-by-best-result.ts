import type { InstagramComparablePost } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'

const NOT_MEASURED = -1

export function sortByBestResult(posts: InstagramComparablePost[]): InstagramComparablePost[] {
  return [...posts].sort(
    (left, right) =>
      (right.timesNormal ?? NOT_MEASURED) - (left.timesNormal ?? NOT_MEASURED) ||
      (right.post.facts.publicPageViews ?? NOT_MEASURED) -
        (left.post.facts.publicPageViews ?? NOT_MEASURED) ||
      left.post.code.localeCompare(right.post.code),
  )
}
