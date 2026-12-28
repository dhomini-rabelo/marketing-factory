import { ContentInsideGroup } from '@/pages/tiktok/components/chapters/content/content-inside-group'
import { describeInsideFinding } from '@/pages/tiktok/components/chapters/content/utils/describe-inside-finding'
import { ChapterPart } from '@/pages/tiktok/components/shared/chapter-part'
import { FindingLine } from '@/pages/tiktok/components/shared/finding-line'
import { ReadNote } from '@/pages/tiktok/components/shared/read-note'
import { useTiktokRound } from '@/pages/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/tiktok/utils/brand-readings'
import { listInsideVideos } from '@/pages/tiktok/utils/inside-videos'
import { findPageReadDay } from '@/pages/tiktok/utils/page-read-day'
import { VIDEO_ORIGINS } from '@/pages/tiktok/utils/video-origin'

const PLANNED_VIDEOS = 12
export function ContentInsideVideos() {
  const { round } = useTiktokRound()
  const study = readTiktokPages(round.data)

  if (study === null) return null

  const videos = listInsideVideos(study)
  const readDays = videos.flatMap((video) => findPageReadDay(study.pages, video.inside.item) ?? [])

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
