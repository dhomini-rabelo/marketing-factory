import type { YoutubeCompetitor, YoutubeOfficialVideo } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'

export const MAX_VISIBLE_VIDEOS = 5

export type VideoGroup = 'outliers' | 'everyday'

export function readVideoGroup(competitor: YoutubeCompetitor, group: VideoGroup): YoutubeOfficialVideo[] {
  const wantsOutliers = group === 'outliers'
  return competitor.videos
    .filter((video) => video.isOutlier === wantsOutliers)
    .sort((first, second) => second.views - first.views)
}

export function formatCoverage({ channelUrl, videosListed, videosReported }: YoutubeCompetitor): string {
  if (channelUrl === null) return 'sem canal no YouTube'
  if (videosReported === null) return `${formatNumber(videosListed)} vídeos lidos, total do canal não informado`
  return `${formatNumber(videosListed)} de ${formatNumber(videosReported)} vídeos do canal lidos`
}
