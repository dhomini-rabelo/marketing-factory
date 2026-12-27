import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import type { MetricCompetitor } from '@/pages/seo/utils/overview-columns'
import { CHANNEL_NOT_COLLECTED } from '@/pages/youtube/utils/competitor-videos'

function describeVideosRead(competitor: YoutubeCompetitor): string {
  if (competitor.videosListed === null) return CHANNEL_NOT_COLLECTED
  const read = `${formatNumber(competitor.videosListed)} vídeos lidos`
  const reported = competitor.videosReported
  return reported === null ? read : `${read} de ${formatNumber(reported)} do canal`
}

export function toMetricCompetitor(competitor: YoutubeCompetitor): MetricCompetitor {
  const { mentions } = competitor

  return {
    name: competitor.name,
    profile: {
      numbers: {
        subscribers: competitor.subscribers,
        videosReported: competitor.videosReported,
        videosListed: competitor.videosListed,
        videosLast30Days: competitor.videosLast30Days,
        videosLast90Days: competitor.videosLast90Days,
        medianViews: competitor.medianViews,
        maxViews: competitor.maxViews,
        medianDurationSeconds: competitor.medianDurationSeconds,
        mentionVideos: mentions.videos,
        mentionPortuguese: mentions.portuguese,
        mentionPositive: mentions.positive,
        mentionMixed: mentions.mixed,
        mentionNeutral: mentions.neutral,
        mentionNegative: mentions.negative,
        mentionWithCriticism: mentions.withCriticism,
      },
      texts: { limits: describeVideosRead(competitor) },
    },
  }
}
