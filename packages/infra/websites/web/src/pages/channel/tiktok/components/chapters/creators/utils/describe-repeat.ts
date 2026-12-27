import {
  filterByOrigin,
  GROUP_PHRASES,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-frequency'
import type { UgcVideo } from '@/pages/channel/tiktok/utils/brand-ugc'
import { formatCount, formatNumber } from '@/pages/channel/tiktok/utils/number-format'
import type { RepeatCreator } from '@/pages/channel/tiktok/utils/repeat-creators'
import { VIDEO_ORIGINS } from '@/pages/channel/tiktok/utils/video-origin'

const NOBODY_REPEATS =
  'Nenhum criador com mais de um vídeo sobre a mesma marca nas buscas feitas.'

export function describeRepeatFinding(creators: RepeatCreator[]): string {
  const total = new Set(creators.map((creator) => creator.account.toLowerCase())).size

  if (total === 0) return NOBODY_REPEATS

  const subject = formatCount(total, 'criador fez', 'criadores fizeram')

  return `${subject} mais de um vídeo sobre a mesma marca nas buscas salvas.`
}

export function listRepeatedVideos(creators: RepeatCreator[]): UgcVideo[] {
  const videos = creators.flatMap((creator) => creator.videos)

  return [...new Map(videos.map((video) => [video.post.videoId, video])).values()]
}

export function describeCreatorCountries({ videos }: RepeatCreator): string {
  return VIDEO_ORIGINS.flatMap((origin) => {
    const total = filterByOrigin(videos, origin).length

    return total === 0 ? [] : [`${formatNumber(total)} ${GROUP_PHRASES[origin]}`]
  }).join(', ')
}
