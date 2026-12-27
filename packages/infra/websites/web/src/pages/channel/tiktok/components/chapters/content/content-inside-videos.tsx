import { ContentInsideGroup } from '@/pages/channel/tiktok/components/chapters/content/content-inside-group'
import { describeInsideFinding } from '@/pages/channel/tiktok/components/chapters/content/utils/describe-inside-finding'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { FindingLine } from '@/pages/channel/tiktok/components/shared/finding-line'
import { ReadNote } from '@/pages/channel/tiktok/components/shared/read-note'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { listInsideVideos } from '@/pages/channel/tiktok/utils/inside-videos'
import { readInstantSeconds, toBrazilDay } from '@/pages/channel/tiktok/utils/post-dates'
import { findPageReadAt } from '@/pages/channel/tiktok/utils/profile-reading'
import { VIDEO_ORIGINS } from '@/pages/channel/tiktok/utils/video-origin'

const PLANNED_VIDEOS = 12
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
