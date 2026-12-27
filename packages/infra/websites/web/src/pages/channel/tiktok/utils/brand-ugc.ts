import {
  TiktokBrandMentionAnswer,
  type TiktokPagesStudy,
  type TiktokPost,
  type TiktokVideoSearch,
} from '@/api/models/tiktok-round-data'
import { normalizeCompetitorName } from '@/layout/utils/competitor-analysis/normalize-competitor-name'
import type { BrandReading } from '@/pages/channel/tiktok/utils/brand-readings'
import {
  readPaidDisclosure,
  type DisclosureReading,
} from '@/pages/channel/tiktok/utils/paid-disclosure'
import {
  readInstantSeconds,
  readPostSeconds,
  toBrazilDay,
} from '@/pages/channel/tiktok/utils/post-dates'
import { findPageReadAt } from '@/pages/channel/tiktok/utils/profile-reading'
import {
  readVideoOrigin,
  type OriginReading,
  type VideoOrigin,
} from '@/pages/channel/tiktok/utils/video-origin'

export type UgcVideo = {
  post: TiktokPost
  day: number
  origin: OriginReading
  disclosure: DisclosureReading
  reason: string
}

export enum LeftOutCause {
  OWN_ACCOUNT = 'own-account',
  OTHER_BRAND = 'other-brand',
  NOT_ABOUT = 'not-about',
  UNKNOWN = 'unknown',
}

export type LeftOutVideo = { post: TiktokPost; cause: LeftOutCause; reason: string | null }

export type BrandUgc = {
  key: string
  brand: string
  reading: BrandReading | null
  searches: TiktokVideoSearch[]
  readDay: number | null
  videos: UgcVideo[]
  leftOut: LeftOutVideo[]
}

type BrandSearch = TiktokVideoSearch & { brand: string }

type BrandEntry = { key: string; brand: string; reading: BrandReading | null }

type BrandAccounts = { own: Set<string>; others: Set<string> }

function isSameBrand(left: string, right: string): boolean {
  return normalizeCompetitorName(left) === normalizeCompetitorName(right)
}

function isBrandSearch(search: TiktokVideoSearch): search is BrandSearch {
  return search.brand !== null
}

function listBrandEntries(study: TiktokPagesStudy, readings: BrandReading[]): BrandEntry[] {
  const known = readings.map((reading) => ({ key: reading.key, brand: reading.brand, reading }))
  const unread = study.searches
    .filter(isBrandSearch)
    .filter((search) => !readings.some((reading) => isSameBrand(reading.brand, search.brand)))
    .filter(
      (search, position, searches) =>
        searches.findIndex((other) => isSameBrand(other.brand, search.brand)) === position,
    )
    .map((search) => ({ key: search.brand, brand: search.brand, reading: null }))

  return [...known, ...unread]
}

function listBrandAccounts(study: TiktokPagesStudy, brand: string): BrandAccounts {
  const accounts: BrandAccounts = { own: new Set(), others: new Set() }

  for (const { owner, account } of study.profiles) {
    if (!('brand' in owner) || !account) continue

    const group = isSameBrand(owner.brand, brand) ? accounts.own : accounts.others

    group.add(account.toLowerCase())
  }

  return accounts
}

function findMention(post: TiktokPost, brand: string) {
  return post.brandMentions?.find((mention) => isSameBrand(mention.brand, brand))
}

function listCandidates(study: TiktokPagesStudy, brand: string): TiktokPost[] {
  const searches = study.searches.filter(isBrandSearch)
  const ownIds = new Set(
    searches
      .filter((search) => isSameBrand(search.brand, brand))
      .flatMap((search) => search.videoIds),
  )
  const otherIds = new Set(
    searches
      .filter((search) => !isSameBrand(search.brand, brand))
      .flatMap((search) => search.videoIds),
  )

  return study.posts.filter(
    (post) =>
      ownIds.has(post.videoId) ||
      (otherIds.has(post.videoId) &&
        findMention(post, brand)?.about === TiktokBrandMentionAnswer.YES),
  )
}

function findLeftOut(
  post: TiktokPost,
  brand: string,
  accounts: BrandAccounts,
): LeftOutVideo | null {
  const account = post.account.toLowerCase()

  if (accounts.own.has(account)) return { post, cause: LeftOutCause.OWN_ACCOUNT, reason: null }

  if (accounts.others.has(account)) return { post, cause: LeftOutCause.OTHER_BRAND, reason: null }

  const mention = findMention(post, brand)

  if (mention?.about === TiktokBrandMentionAnswer.YES) return null

  const isNotAbout = mention?.about === TiktokBrandMentionAnswer.NO
  const cause = isNotAbout ? LeftOutCause.NOT_ABOUT : LeftOutCause.UNKNOWN

  return { post, cause, reason: mention?.reason ?? null }
}

function describeVideo(study: TiktokPagesStudy, post: TiktokPost, brand: string): UgcVideo {
  return {
    post,
    day: toBrazilDay(readPostSeconds(post.videoId)),
    origin: readVideoOrigin(study, post.videoId),
    disclosure: readPaidDisclosure(study, post),
    reason: findMention(post, brand)?.reason ?? '',
  }
}

function findReadDay(study: TiktokPagesStudy, searches: TiktokVideoSearch[]): number | null {
  const [latest] = searches
    .map((search) => findPageReadAt(study.pages, search.item))
    .filter((readAt) => readAt !== null)
    .map(readInstantSeconds)
    .sort((left, right) => right - left)

  return latest === undefined ? null : toBrazilDay(latest)
}

function compareLatestFirst(left: TiktokPost, right: TiktokPost): number {
  return readPostSeconds(right.videoId) - readPostSeconds(left.videoId)
}

function readBrandUgc(study: TiktokPagesStudy, entry: BrandEntry): BrandUgc {
  const searches = study.searches.filter(
    (search) => isBrandSearch(search) && isSameBrand(search.brand, entry.brand),
  )
  const accounts = listBrandAccounts(study, entry.brand)
  const videos: UgcVideo[] = []
  const leftOut: LeftOutVideo[] = []

  for (const post of listCandidates(study, entry.brand).sort(compareLatestFirst)) {
    const excluded = findLeftOut(post, entry.brand, accounts)

    if (excluded) leftOut.push(excluded)
    else videos.push(describeVideo(study, post, entry.brand))
  }

  return { ...entry, searches, readDay: findReadDay(study, searches), videos, leftOut }
}

export function listBrandUgc(study: TiktokPagesStudy, readings: BrandReading[]): BrandUgc[] {
  return listBrandEntries(study, readings).map((entry) => readBrandUgc(study, entry))
}

export function countAccounts(videos: UgcVideo[]): number {
  return new Set(videos.map((video) => video.post.account.toLowerCase())).size
}

export function listDistinctVideos(brands: BrandUgc[], origin: VideoOrigin): UgcVideo[] {
  const byId = new Map<string, UgcVideo>()

  for (const video of brands.flatMap((brand) => brand.videos)) {
    if (video.origin.origin !== origin || byId.has(video.post.videoId)) continue

    byId.set(video.post.videoId, video)
  }

  return [...byId.values()].sort((left, right) => compareLatestFirst(left.post, right.post))
}
