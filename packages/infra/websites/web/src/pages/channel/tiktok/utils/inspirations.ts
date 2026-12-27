import {
  TiktokVideoGroup,
  type TiktokDescribedVideo,
  type TiktokEvidence,
  type TiktokPagesStudy,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import { describeFormat } from '@/pages/channel/tiktok/utils/annotated-items'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { describeAccount } from '@/pages/channel/tiktok/utils/describe-account'
import { listInsideVideos } from '@/pages/channel/tiktok/utils/inside-videos'
import { isMissing, NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

const UNNAMED_POST_FORMAT = 'post do TikTok'

export type Inspiration = {
  id: string
  from: 'ad' | 'video' | 'competitorAd' | 'describedVideo' | 'post'
  publisher: string
  opening: string | null
  format: string
  caption: string | null
  url: string | null
  evidence: TiktokEvidence | null
}

function isBanned(video: TiktokDescribedVideo): boolean {
  return Boolean(video.banned) || video.group === TiktokVideoGroup.BANNED
}

function findUrl(evidence: TiktokEvidence): string | null {
  return evidence.origin === 'example' ? null : evidence.url
}

function listPosts(study: TiktokPagesStudy): Inspiration[] {
  const openings = new Map(listInsideVideos(study).map(({ inside }) => [inside.videoId, inside.opening.trim()]))

  return study.posts.map((post) => ({
    id: post.videoId,
    from: 'post',
    publisher: describeAccount(post.account),
    opening: openings.get(post.videoId) || null,
    caption: isMissing(post.caption) ? null : post.caption,
    format: isMissing(post.format) ? UNNAMED_POST_FORMAT : post.format.text,
    url: post.url,
    evidence: null,
  }))
}

function listSources(data: TiktokRoundData): Inspiration[] {
  const ads: Inspiration[] = data.content.ads.map((ad) => ({
    id: ad.id,
    from: 'ad',
    publisher: ad.advertiser,
    opening: ad.opening,
    format: describeFormat(ad),
    caption: null,
    url: findUrl(ad.evidence),
    evidence: ad.evidence,
  }))
  const videos: Inspiration[] = data.creators.fromTool.map((creator) => ({
    id: creator.video.id,
    from: 'video',
    publisher: creator.handle,
    opening: creator.video.opening,
    format: describeFormat(creator.video),
    caption: null,
    url: findUrl(creator.video.evidence),
    evidence: creator.video.evidence,
  }))
  const competitorAds: Inspiration[] = data.competitors.ads.map((ad) => ({
    id: ad.id,
    from: 'competitorAd',
    publisher: ad.advertiser,
    opening: ad.opening,
    format: describeFormat(ad),
    caption: null,
    url: findUrl(ad.evidence),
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
      caption: null,
      url: findUrl(video.evidence),
      evidence: video.evidence,
    }))

  const study = readTiktokPages(data)
  const posts = study === null ? [] : listPosts(study)

  return [...ads, ...videos, ...competitorAds, ...describedVideos, ...posts]
}

export function findInspirations(data: TiktokRoundData, ids: string[]): Inspiration[] {
  const sources = listSources(data)

  return ids.flatMap((id) => sources.filter((source) => source.id === id))
}
