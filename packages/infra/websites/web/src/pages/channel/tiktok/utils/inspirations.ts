import {
  TiktokVideoGroup,
  type TiktokDescribedVideo,
  type TiktokEvidence,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import { describeFormat } from '@/pages/channel/tiktok/utils/annotated-items'
import { NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

export type Inspiration = {
  id: string
  from: 'ad' | 'video' | 'competitorAd' | 'describedVideo'
  publisher: string
  opening: string | null
  format: string
  evidence: TiktokEvidence
}

function isBanned(video: TiktokDescribedVideo): boolean {
  return Boolean(video.banned) || video.group === TiktokVideoGroup.BANNED
}

function listSources(data: TiktokRoundData): Inspiration[] {
  const ads: Inspiration[] = data.content.ads.map((ad) => ({
    id: ad.id,
    from: 'ad',
    publisher: ad.advertiser,
    opening: ad.opening,
    format: describeFormat(ad),
    evidence: ad.evidence,
  }))
  const videos: Inspiration[] = data.creators.fromTool.map((creator) => ({
    id: creator.video.id,
    from: 'video',
    publisher: creator.handle,
    opening: creator.video.opening,
    format: describeFormat(creator.video),
    evidence: creator.video.evidence,
  }))
  const competitorAds: Inspiration[] = data.competitors.ads.map((ad) => ({
    id: ad.id,
    from: 'competitorAd',
    publisher: ad.advertiser,
    opening: ad.opening,
    format: describeFormat(ad),
    evidence: ad.evidence,
  }))
  const describedVideos: Inspiration[] = data.content.describedVideos
    .filter((video) => !isBanned(video))
    .map((video) => ({
      id: video.id,
      from: 'describedVideo',
      publisher: video.account ?? video.brand ?? NOT_INFORMED,
      opening: video.opening,
      format: video.format,
      evidence: video.evidence,
    }))

  return [...ads, ...videos, ...competitorAds, ...describedVideos]
}

export function findInspirations(data: TiktokRoundData, ids: string[]): Inspiration[] {
  const sources = listSources(data)

  return ids.flatMap((id) => sources.filter((source) => source.id === id))
}
