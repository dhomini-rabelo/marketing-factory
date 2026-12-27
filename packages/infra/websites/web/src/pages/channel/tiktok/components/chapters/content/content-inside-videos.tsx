import { ContentInsideGroup } from '@/pages/channel/tiktok/components/chapters/content/content-inside-group'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import { ReadNote } from '@/pages/channel/tiktok/components/shared/read-note'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { isMoreSavedThanLiked, listInsideVideos, type InsideVideoReading } from '@/pages/channel/tiktok/utils/inside-videos'
import { joinNames } from '@/pages/channel/tiktok/utils/number-format'
import { readInstantSeconds, toBrazilDay } from '@/pages/channel/tiktok/utils/post-dates'
import { describeViews } from '@/pages/channel/tiktok/utils/post-views'
import { findPageReadAt } from '@/pages/channel/tiktok/utils/profile-reading'
import { VIDEO_ORIGINS, VideoOrigin } from '@/pages/channel/tiktok/utils/video-origin'

const PLANNED_VIDEOS = 12
const FINDING_ORIGINS: Record<VideoOrigin, string> = {
  [VideoOrigin.BRAZIL]: 'do Brasil',
  [VideoOrigin.ABROAD]: 'do exterior',
  [VideoOrigin.UNCONFIRMED]: 'com país não confirmado',
}

function describeInsideFinding(videos: InsideVideoReading[]): string {
  if (videos.length === 0) return 'Nenhum vídeo foi visto por dentro ainda.'

  const counts = VIDEO_ORIGINS.map(
    (origin) => `${videos.filter((video) => video.origin.origin === origin).length} ${FINDING_ORIGINS[origin]}`,
  )
  const seen = `Vistos por dentro: ${joinNames(counts)}.`
  const mostSaved = videos.find((video) => isMoreSavedThanLiked(video.inside))

  if (mostSaved === undefined) return seen

  const { saves, likes } = mostSaved.inside

  return `${seen} O de ${mostSaved.item.publisher} foi mais salvo (${describeViews(saves)}) do que curtido (${describeViews(likes)}).`
}

export function ContentInsideVideos() {
  const { round } = useTiktokRound()
  const study = readTiktokPages(round.data)

  if (study === null) return null

  const videos = listInsideVideos(study)
  const readDays = videos.flatMap((video) => {
    const readAt = findPageReadAt(study.pages, video.inside.item)

    return readAt === null ? [] : [toBrazilDay(readInstantSeconds(readAt))]
  })

  return (
    <ChapterPart
      id="conteudo-por-dentro"
      title="Vídeos por dentro"
      note={`como o vídeo começa e prende; a meta é olhar até ${PLANNED_VIDEOS}`}
    >
      <FindingLine>{describeInsideFinding(videos)}</FindingLine>
      <ReadNote readDays={readDays}>são vídeos escolhidos para olhar por dentro, não uma amostra.</ReadNote>
      {videos.length > 0 &&
        VIDEO_ORIGINS.map((origin) => (
          <ContentInsideGroup key={origin} origin={origin} videos={videos.filter((video) => video.origin.origin === origin)} />
        ))}
    </ChapterPart>
  )
}
