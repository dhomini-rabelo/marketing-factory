import {
  type InstagramComparableBrand,
  type InstagramComparablePost,
  isBrandPost,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'

export type InstagramBrandCount = InstagramComparableBrand & { count: number }

export function countByBrand(posts: InstagramComparablePost[]): InstagramBrandCount[] {
  const counts = new Map<string, InstagramBrandCount>()

  for (const { brand } of posts.filter(isBrandPost)) {
    const count = (counts.get(brand.competitorId)?.count ?? 0) + 1

    counts.set(brand.competitorId, { ...brand, count })
  }

  return [...counts.values()].sort(
    (left, right) => right.count - left.count || left.name.localeCompare(right.name),
  )
}
