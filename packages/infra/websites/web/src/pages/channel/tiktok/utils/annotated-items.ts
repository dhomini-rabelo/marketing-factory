import type {
  TiktokCallToAction,
  TiktokContentSheet,
  TiktokEvidence,
  TiktokListed,
  TiktokMarket,
  TiktokRoundData,
  TiktokValue,
} from '@/api/models/tiktok-round-data'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { listInsideItems } from '@/pages/channel/tiktok/utils/inside-videos'
import { readListed } from '@/pages/channel/tiktok/utils/round-values'

export type AnnotatedItem = {
  id: string
  source: 'ad' | 'video'
  market: TiktokMarket
  publisher: string
  opening: string
  callToAction: TiktokListed<TiktokCallToAction>
  sheet: TiktokContentSheet
  likes: TiktokValue | null
  clickRank: TiktokValue | null
  views: TiktokValue | null
  evidence: TiktokEvidence
}

export function listAdItems(data: TiktokRoundData, market: TiktokMarket): AnnotatedItem[] {
  return data.content.ads
    .filter((ad) => ad.market === market)
    .map((ad) => ({
      id: ad.id,
      source: 'ad',
      market: ad.market,
      publisher: ad.advertiser,
      opening: ad.opening,
      callToAction: ad.callToAction,
      sheet: ad.sheet,
      likes: ad.likes,
      clickRank: ad.clickRank,
      views: null,
      evidence: ad.evidence,
    }))
}

export function listVideoItems(data: TiktokRoundData, market: TiktokMarket): AnnotatedItem[] {
  return data.creators.fromTool
    .filter((creator) => creator.market === market)
    .map((creator) => ({
      ...creator.video,
      source: 'video',
      market: creator.market,
      publisher: creator.handle,
      likes: null,
      clickRank: null,
    }))
}

export function listAnnotatedItems(data: TiktokRoundData, market: TiktokMarket): AnnotatedItem[] {
  const videoItems = readTiktokPages(data) === null ? listVideoItems(data, market) : listInsideItems(data, market)

  return [...listAdItems(data, market), ...videoItems]
}

export function describeFormat(item: Pick<AnnotatedItem, 'sheet'>): string {
  const mediaFormat = readListed(item.sheet.mediaFormat)

  return item.sheet.videoType ? `${mediaFormat}, ${readListed(item.sheet.videoType)}` : mediaFormat
}
