import { calculateTypicalTimesNormal } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/calculate-typical-times-normal'
import { countByBrand } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/count-by-brand'
import type {
  InstagramCharacteristic,
  InstagramCharacteristicComparison,
  InstagramComparisons,
  InstagramDominantBrand,
  InstagramOptionComparison,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-comparisons'
import { readComparisonVerdict } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/read-comparison-verdict'
import { readOpeningType } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/read-opening-type'
import {
  type InstagramComparablePost,
  isBrandPost,
  isComparableBrandVideo,
} from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/select-comparable-posts'
import {
  InstagramEndingType,
  InstagramOpeningType,
  type InstagramPost,
  InstagramSpeechOrText,
  InstagramWhoAppears,
} from '@domain/competitor-analysis/enterprise/entities/instagram-post'

const BEST_TIMES_NORMAL = 2
const MINIMUM_VIDEOS_FOR_DOMINANT_BRAND = 5
const DURATION_LIMITS = [
  { option: 'up-to-15', maximumSeconds: 15 },
  { option: '16-to-30', maximumSeconds: 30 },
  { option: '31-to-60', maximumSeconds: 60 },
  { option: 'over-60', maximumSeconds: Infinity },
]

type Characteristic = {
  characteristic: InstagramCharacteristic
  options: string[]
  read: (post: InstagramPost) => string | null
}

const CHARACTERISTICS: Characteristic[] = [
  { characteristic: 'opening', options: Object.values(InstagramOpeningType), read: readOpeningType },
  {
    characteristic: 'duration',
    options: DURATION_LIMITS.map(({ option }) => option),
    read: readDurationOption,
  },
  {
    characteristic: 'who-appears',
    options: Object.values(InstagramWhoAppears),
    read: ({ claudeReading }) => claudeReading.whoAppears,
  },
  {
    characteristic: 'speech-or-text',
    options: Object.values(InstagramSpeechOrText),
    read: ({ claudeReading }) => claudeReading.speechOrText,
  },
  {
    characteristic: 'ending',
    options: Object.values(InstagramEndingType),
    read: ({ claudeReading }) => claudeReading.endingType,
  },
]

type Groups = {
  watched: InstagramComparablePost[]
  best: InstagramComparablePost[]
  common: InstagramComparablePost[]
}

export function compareBestAgainstCommon(
  posts: InstagramComparablePost[],
): InstagramComparisons['bestAgainstCommon'] {
  const watched = posts.filter((post) => isBrandPost(post) && post.isWatchedVideo)
  const comparable = watched.filter(isComparableBrandVideo)
  const best = comparable.filter((video) => video.timesNormal >= BEST_TIMES_NORMAL)
  const common = comparable.filter((video) => video.timesNormal < BEST_TIMES_NORMAL)

  return {
    watchedBrandVideos: watched.length,
    comparableBrandVideos: comparable.length,
    best: readCodes(best),
    common: readCodes(common),
    characteristics: CHARACTERISTICS.map((characteristic) =>
      compareCharacteristic(characteristic, { watched, best, common }),
    ),
  }
}

function compareCharacteristic(
  { characteristic, options, read }: Characteristic,
  groups: Groups,
): InstagramCharacteristicComparison {
  const isClassified = ({ post }: InstagramComparablePost) => read(post) !== null
  const classified = {
    watched: groups.watched,
    best: groups.best.filter(isClassified),
    common: groups.common.filter(isClassified),
  }

  return {
    characteristic,
    best: readCodes(classified.best),
    common: readCodes(classified.common),
    options: options.flatMap((option) => {
      const hasOption = ({ post }: InstagramComparablePost) => read(post) === option
      const videos = classified.watched.filter(hasOption)

      return videos.length === 0
        ? []
        : [compareOption({ option, videos, hasOption, groups: classified })]
    }),
  }
}

function compareOption({
  option,
  videos,
  hasOption,
  groups,
}: {
  option: string
  videos: InstagramComparablePost[]
  hasOption: (post: InstagramComparablePost) => boolean
  groups: Groups
}): InstagramOptionComparison {
  const best = groups.best.filter(hasOption)
  const common = groups.common.filter(hasOption)

  return {
    option,
    videos: readCodes(videos),
    best: readCodes(best),
    common: readCodes(common),
    typicalTimesNormal: calculateTypicalTimesNormal(videos),
    verdict: readComparisonVerdict({
      best: describeSide({ total: groups.best, matching: best }),
      common: describeSide({ total: groups.common, matching: common }),
    }),
    dominantBrand: findDominantBrand(videos),
  }
}

function describeSide({
  total,
  matching,
}: {
  total: InstagramComparablePost[]
  matching: InstagramComparablePost[]
}) {
  return {
    total: total.length,
    matching: matching.length,
    matchingBrands: countByBrand(matching).length,
  }
}

function findDominantBrand(videos: InstagramComparablePost[]): InstagramDominantBrand | null {
  if (videos.length < MINIMUM_VIDEOS_FOR_DOMINANT_BRAND) {
    return null
  }

  const [first] = countByBrand(videos)

  return first && first.count * 2 > videos.length
    ? { name: first.name, count: first.count, total: videos.length }
    : null
}

function readDurationOption({ facts }: InstagramPost): string | null {
  const seconds = facts.durationSeconds

  if (seconds === null) {
    return null
  }

  return DURATION_LIMITS.find(({ maximumSeconds }) => seconds <= maximumSeconds)?.option ?? null
}

function readCodes(posts: InstagramComparablePost[]): string[] {
  return posts.map(({ post }) => post.code)
}
