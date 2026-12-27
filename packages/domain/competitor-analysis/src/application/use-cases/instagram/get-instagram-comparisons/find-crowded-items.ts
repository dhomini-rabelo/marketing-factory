import { calculateTypicalTimesNormal } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/calculate-typical-times-normal'
import { countByBrand } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/count-by-brand'
import type {
  InstagramComparisons,
  InstagramCrowdedCoverage,
  InstagramCrowdedItem,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-comparisons'
import { isInstagramWholeTopic } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-topic-names'
import { readOpeningType } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/read-opening-type'
import {
  type InstagramBrandPost,
  type InstagramComparableBrandVideo,
  type InstagramComparablePost,
  isBrandPost,
  isComparableBrandVideo,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'
import { InstagramOpeningType } from '@domain/competitor-analysis/enterprise/entities/instagram-post'

const MINIMUM_BRANDS = 4
const MAXIMUM_TYPICAL_TIMES_NORMAL = 1

type InstagramWidelyUsedItem = {
  kind: InstagramCrowdedItem['kind']
  name: string
  brands: string[]
  comparableVideos: InstagramComparableBrandVideo[]
}

export function findCrowdedItems(
  posts: InstagramComparablePost[],
): Pick<InstagramComparisons['subjects'], 'crowded' | 'crowdedCoverage'> {
  const brandPosts = posts.filter(isBrandPost)
  const widelyUsed = [
    ...listWidelyUsedItems('subject', brandPosts, listNarrowSubjects),
    ...listWidelyUsedItems('opening', brandPosts, listNamedOpenings),
  ]

  return {
    crowded: widelyUsed
      .flatMap(buildCrowdedItem)
      .sort(
        (left, right) =>
          right.brands.length - left.brands.length ||
          right.videos.length - left.videos.length ||
          left.name.localeCompare(right.name),
      ),
    crowdedCoverage: summarizeCoverage(brandPosts.filter(isComparableBrandVideo), widelyUsed),
  }
}

function listNarrowSubjects({ post }: InstagramBrandPost): string[] {
  return (post.claudeReading.narrowSubjects ?? []).filter(
    (subject) => !isInstagramWholeTopic(subject),
  )
}

function listNamedOpenings({ post, isWatchedVideo }: InstagramBrandPost): string[] {
  const openingType = readOpeningType(post)

  return !isWatchedVideo || openingType === null || openingType === InstagramOpeningType.OTHER
    ? []
    : [openingType]
}

function listWidelyUsedItems(
  kind: InstagramCrowdedItem['kind'],
  posts: InstagramBrandPost[],
  listNames: (post: InstagramBrandPost) => string[],
): InstagramWidelyUsedItem[] {
  return [...groupByName(posts, listNames)].flatMap(([name, found]) => {
    const brands = countByBrand(found).map((brand) => brand.name)
    const comparableVideos = found.filter(isComparableBrandVideo)

    return brands.length < MINIMUM_BRANDS ? [] : [{ kind, name, brands, comparableVideos }]
  })
}

function groupByName(
  posts: InstagramBrandPost[],
  listNames: (post: InstagramBrandPost) => string[],
): Map<string, InstagramBrandPost[]> {
  const groups = new Map<string, InstagramBrandPost[]>()

  for (const post of posts) {
    for (const name of listNames(post)) {
      groups.set(name, [...(groups.get(name) ?? []), post])
    }
  }

  return groups
}

function buildCrowdedItem({
  kind,
  name,
  brands,
  comparableVideos,
}: InstagramWidelyUsedItem): InstagramCrowdedItem[] {
  const typicalTimesNormal = calculateTypicalTimesNormal(comparableVideos)

  if (typicalTimesNormal === null || typicalTimesNormal > MAXIMUM_TYPICAL_TIMES_NORMAL) {
    return []
  }

  const videos = comparableVideos.map(({ post }) => post.code)

  return [{ kind, name, brands, videos, typicalTimesNormal }]
}

function summarizeCoverage(
  videos: InstagramComparableBrandVideo[],
  widelyUsed: InstagramWidelyUsedItem[],
): InstagramCrowdedCoverage {
  return {
    comparableVideos: videos.length,
    withSubject: videos.filter(({ post }) => post.claudeReading.narrowSubjects !== null).length,
    withOpening: videos.filter(
      ({ post, isWatchedVideo }) => isWatchedVideo && readOpeningType(post) !== null,
    ).length,
    undecided: widelyUsed.filter(
      ({ comparableVideos }) => calculateTypicalTimesNormal(comparableVideos) === null,
    ).length,
  }
}
