import type { BrandUgc, UgcVideo } from '@/pages/channel/tiktok/utils/brand-ugc'
import { readPostSeconds } from '@/pages/channel/tiktok/utils/post-dates'

export type RepeatCreator = {
  key: string
  brand: string
  brandUgc: BrandUgc
  account: string
  videos: UgcVideo[]
}

const MINIMUM_VIDEOS_TO_REPEAT = 2

function groupByAccount(videos: UgcVideo[]): UgcVideo[][] {
  const groups = new Map<string, UgcVideo[]>()

  for (const video of videos) {
    const account = video.post.account.toLowerCase()

    groups.set(account, [...(groups.get(account) ?? []), video])
  }

  return [...groups.values()]
}

function listBrandRepeats(brandUgc: BrandUgc): RepeatCreator[] {
  return groupByAccount(brandUgc.videos)
    .filter((group) => group.length >= MINIMUM_VIDEOS_TO_REPEAT)
    .map((group) => ({
      key: `${brandUgc.key}:${group[0].post.account.toLowerCase()}`,
      brand: brandUgc.brand,
      brandUgc,
      account: group[0].post.account,
      videos: group,
    }))
}

function readLatestSeconds(creator: RepeatCreator): number {
  return readPostSeconds(creator.videos[0].post.videoId)
}

export function listRepeatCreators(brands: BrandUgc[]): RepeatCreator[] {
  return brands
    .flatMap(listBrandRepeats)
    .sort(
      (left, right) =>
        right.videos.length - left.videos.length ||
        readLatestSeconds(right) - readLatestSeconds(left),
    )
}
