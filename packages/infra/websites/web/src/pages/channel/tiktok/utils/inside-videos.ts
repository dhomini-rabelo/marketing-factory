import {
  TiktokMarket,
  TiktokStatementKind,
  type TiktokInsideVideo,
  type TiktokPagesStudy,
  type TiktokPost,
  type TiktokRoundData,
  type TiktokValue,
} from '@/api/models/tiktok-round-data'
import { describeAccount } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import type { AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { readPaidDisclosure, type DisclosureReading } from '@/pages/channel/tiktok/utils/paid-disclosure'
import { readInstantSeconds, toBrazilDay, toCalendarDate } from '@/pages/channel/tiktok/utils/post-dates'
import { readViews } from '@/pages/channel/tiktok/utils/post-views'
import { findPageReadAt } from '@/pages/channel/tiktok/utils/profile-reading'
import { isMissing } from '@/pages/channel/tiktok/utils/round-values'
import { readVideoOrigin, VideoOrigin, type OriginReading } from '@/pages/channel/tiktok/utils/video-origin'

export type SheetItem = Omit<AnnotatedItem, 'market'>

export type InsideVideoReading = {
  inside: TiktokInsideVideo
  post: TiktokPost
  origin: OriginReading
  disclosure: DisclosureReading
  item: SheetItem
}

const SHORT_NUMBER = /(?:[.,](\d+))?\s*(k|mil|m|mi)$/i
const THOUSAND_SUFFIXES = ['k', 'mil']

const MARKET_ORIGINS: Record<TiktokMarket, VideoOrigin> = {
  [TiktokMarket.BRAZIL]: VideoOrigin.BRAZIL,
  [TiktokMarket.ABROAD]: VideoOrigin.ABROAD,
}

function listFirstSightings(insideVideos: TiktokInsideVideo[]): TiktokInsideVideo[] {
  const sightings = new Map<string, TiktokInsideVideo>()

  for (const inside of [...insideVideos].sort((left, right) => left.item - right.item)) {
    if (!sightings.has(inside.videoId)) sightings.set(inside.videoId, inside)
  }

  return [...sightings.values()]
}

function buildItem(input: { inside: TiktokInsideVideo; post: TiktokPost; readAt: string }): SheetItem {
  const { inside, post, readAt } = input

  return {
    id: `inside-${inside.item}`,
    source: 'video',
    publisher: describeAccount(post.account),
    opening: inside.opening,
    callToAction: inside.callToAction,
    sheet: inside.sheet,
    views: post.views,
    likes: null,
    clickRank: null,
    evidence: {
      origin: 'annotation',
      kind: TiktokStatementKind.FACT,
      tool: 'TikTok',
      queryNumber: inside.item,
      collectedAt: toCalendarDate(toBrazilDay(readInstantSeconds(readAt))),
      url: post.url,
      example: false,
    },
  }
}

function readInsideVideo(study: TiktokPagesStudy, inside: TiktokInsideVideo): InsideVideoReading | null {
  const post = study.posts.find((candidate) => candidate.videoId === inside.videoId)
  const readAt = findPageReadAt(study.pages, inside.item)

  if (post === undefined || readAt === null) return null

  return {
    inside,
    post,
    origin: readVideoOrigin(study, inside.videoId),
    disclosure: readPaidDisclosure(study, post),
    item: buildItem({ inside, post, readAt }),
  }
}

function readAmount(value: TiktokValue): number | null {
  return readViews(value)?.amount ?? null
}

export function listInsideVideos(study: TiktokPagesStudy): InsideVideoReading[] {
  return listFirstSightings(study.insideVideos)
    .flatMap((inside) => readInsideVideo(study, inside) ?? [])
    .sort((left, right) => (readAmount(right.inside.saves) ?? -1) - (readAmount(left.inside.saves) ?? -1))
}

function listInsideVideosOfRound(data: TiktokRoundData): InsideVideoReading[] {
  const study = readTiktokPages(data)

  return study === null ? [] : listInsideVideos(study)
}

export function listInsideItems(data: TiktokRoundData, market: TiktokMarket): AnnotatedItem[] {
  return listInsideVideosOfRound(data)
    .filter((reading) => reading.origin.origin === MARKET_ORIGINS[market])
    .map((reading) => ({ ...reading.item, market }))
}

export function countUnconfirmedInside(data: TiktokRoundData): number {
  return listInsideVideosOfRound(data).filter((reading) => reading.origin.origin === VideoOrigin.UNCONFIRMED).length
}

function readShortStep(value: TiktokValue): number {
  if (isMissing(value)) return 0

  const short = SHORT_NUMBER.exec(value.trim())

  if (short === null) return 0

  const [, decimals = '', suffix] = short
  const unit = THOUSAND_SUFFIXES.includes(suffix.toLowerCase()) ? 1000 : 1_000_000

  return unit / 10 ** decimals.length
}

export function isMoreSavedThanLiked(inside: TiktokInsideVideo): boolean {
  const saves = readViews(inside.saves)
  const likes = readViews(inside.likes)

  if (saves === null || likes === null) return false

  const difference = saves.amount - likes.amount
  const hidden = saves.isRounded === likes.isRounded ? 0 : readShortStep(inside.saves) + readShortStep(inside.likes)

  return difference > 0 && difference >= hidden
}
