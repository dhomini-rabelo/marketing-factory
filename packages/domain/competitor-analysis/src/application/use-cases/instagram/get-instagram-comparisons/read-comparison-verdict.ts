import type { InstagramReadingVerdict } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-comparisons'

const MINIMUM_POSTS = 5
const MINIMUM_BRANDS = 2

type Side = { total: number; matching: number; matchingBrands: number }

export function readComparisonVerdict({
  best,
  common,
}: {
  best: Side
  common: Side
}): InstagramReadingVerdict {
  const hasFewPosts =
    best.total < MINIMUM_POSTS ||
    common.total < MINIMUM_POSTS ||
    best.matching + common.matching < MINIMUM_POSTS

  if (hasFewPosts) {
    return 'few-posts'
  }

  if (appearsMore({ side: best, other: common })) {
    return 'more'
  }

  return appearsMore({ side: common, other: best }) ? 'less' : 'no-clear-difference'
}

function appearsMore({ side, other }: { side: Side; other: Side }): boolean {
  return (
    side.matching >= MINIMUM_POSTS &&
    side.matchingBrands >= MINIMUM_BRANDS &&
    2 * side.matching * other.total >= 3 * other.matching * side.total
  )
}
