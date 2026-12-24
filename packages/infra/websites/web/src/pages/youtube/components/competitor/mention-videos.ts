import type { YoutubeThirdPartyVideo, YoutubeTone } from '@/api/models/youtube-research'

export type MentionVideo = {
  video: YoutubeThirdPartyVideo
  tone: YoutubeTone
  verdict: string | null
}

export function readMentionVideos(videos: YoutubeThirdPartyVideo[], brandName: string): MentionVideo[] {
  return videos
    .flatMap((video) => {
      const brand = video.brands.find((candidate) => candidate.name === brandName)
      return brand ? [{ video, tone: brand.tone, verdict: brand.verdict }] : []
    })
    .sort((first, second) => second.video.views - first.video.views)
}
