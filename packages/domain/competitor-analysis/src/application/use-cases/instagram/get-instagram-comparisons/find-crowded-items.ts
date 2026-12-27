import { calculateTypicalTimesNormal } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/calculate-typical-times-normal'
import { countByBrand } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/count-by-brand'
import type { InstagramCrowdedItem } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-comparisons'
import { isInstagramWholeTopic } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-topic-names'
import { readOpeningType } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/read-opening-type'
import {
  type InstagramComparableBrandVideo,
  type InstagramComparablePost,
  isComparableBrandVideo,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'
import { InstagramOpeningType } from '@domain/competitor-analysis/enterprise/entities/instagram-post'

const MINIMUM_BRANDS = 4
const MAXIMUM_TYPICAL_TIMES_NORMAL = 1

export function findCrowdedItems(posts: InstagramComparablePost[]): InstagramCrowdedItem[] {
  const videos = posts.filter(isComparableBrandVideo)
  const subjects = groupByName(videos, ({ post }) =>
    (post.claudeReading.narrowSubjects ?? []).filter((subject) => !isInstagramWholeTopic(subject)),
  )
  const openings = groupByName(videos, listNamedOpenings)

  return [
    ...[...subjects].flatMap(([name, found]) => buildCrowdedItem('subject', name, found)),
    ...[...openings].flatMap(([name, found]) => buildCrowdedItem('opening', name, found)),
  ].sort(
    (left, right) =>
      right.brands.length - left.brands.length ||
      right.videos.length - left.videos.length ||
      left.name.localeCompare(right.name),
  )
}

function listNamedOpenings({ post, isWatchedVideo }: InstagramComparableBrandVideo): string[] {
  const openingType = readOpeningType(post)

  return !isWatchedVideo || openingType === null || openingType === InstagramOpeningType.OTHER
    ? []
    : [openingType]
}

function groupByName(
  videos: InstagramComparableBrandVideo[],
  listNames: (video: InstagramComparableBrandVideo) => string[],
): Map<string, InstagramComparableBrandVideo[]> {
  const groups = new Map<string, InstagramComparableBrandVideo[]>()

  for (const video of videos) {
    for (const name of listNames(video)) {
      groups.set(name, [...(groups.get(name) ?? []), video])
    }
  }

  return groups
}

function buildCrowdedItem(
  kind: InstagramCrowdedItem['kind'],
  name: string,
  videos: InstagramComparableBrandVideo[],
): InstagramCrowdedItem[] {
  const brands = countByBrand(videos)
  const typicalTimesNormal = calculateTypicalTimesNormal(videos)

  if (
    brands.length < MINIMUM_BRANDS ||
    typicalTimesNormal === null ||
    typicalTimesNormal > MAXIMUM_TYPICAL_TIMES_NORMAL
  ) {
    return []
  }

  return [
    {
      kind,
      name,
      brands: brands.map((brand) => brand.name),
      videos: videos.map(({ post }) => post.code),
      typicalTimesNormal,
    },
  ]
}
