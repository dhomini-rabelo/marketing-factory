import { ORIGIN_PHRASES } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import { isMoreSavedThanLiked, type InsideVideoReading } from '@/pages/channel/tiktok/utils/inside-videos'
import { joinNames } from '@/pages/channel/tiktok/utils/number-format'
import { describeViews } from '@/pages/channel/tiktok/utils/post-views'
import { VIDEO_ORIGINS } from '@/pages/channel/tiktok/utils/video-origin'

export function describeInsideFinding(videos: InsideVideoReading[]): string {
  if (videos.length === 0) return 'Nenhum vídeo foi visto por dentro ainda.'

  const counts = VIDEO_ORIGINS.map(
    (origin) => `${videos.filter((video) => video.origin.origin === origin).length} ${ORIGIN_PHRASES[origin]}`,
  )
  const seen = `Vistos por dentro: ${joinNames(counts)}.`
  const mostSaved = videos.find((video) => isMoreSavedThanLiked(video.inside))

  if (mostSaved === undefined) return seen

  const { saves, likes } = mostSaved.inside

  return `${seen} O de ${mostSaved.item.publisher} foi mais salvo (${describeViews(saves)}) do que curtido (${describeViews(likes)}).`
}
