import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { DetailSection } from '@/pages/youtube/components/competitor/detail-section'
import { OfficialVideoTable } from '@/pages/youtube/components/competitor/official-video-table'
import { ListDialogButton } from '@/pages/youtube/components/list-dialog-button'
import {
  CHANNEL_NOT_COLLECTED,
  CHANNEL_NOT_COLLECTED_VIDEOS,
  MAX_VISIBLE_VIDEOS,
  readVideoGroup,
  type VideoGroup,
} from '@/pages/youtube/utils/competitor-videos'

const GROUP_TEXTS: Record<VideoGroup, { position: number; title: string; note: string; empty: string; caveat: string | null }> = {
  outliers: {
    position: 2,
    title: 'Vídeos que renderam acima do normal',
    note: 'pelo menos 10 vezes a mediana do canal e 10 vezes os inscritos',
    empty: 'Nenhum vídeo acima do normal entre os lidos.',
    caveat: 'Um vídeo muito acima do normal pode ter tido divulgação paga. A coleta não prova isso.',
  },
  everyday: {
    position: 3,
    title: 'Demais vídeos do canal',
    note: 'o dia a dia do canal, do mais visto para o menos visto',
    empty: 'Nenhum outro vídeo coletado neste canal.',
    caveat: null,
  },
}

type OfficialVideosSectionProps = {
  group: VideoGroup
  competitor: YoutubeCompetitor
}

export function OfficialVideosSection({ group, competitor }: OfficialVideosSectionProps) {
  const videos = readVideoGroup(competitor, group)
  const texts = GROUP_TEXTS[group]
  const isNotCollected = competitor.videosListed === null
  const count = isNotCollected ? CHANNEL_NOT_COLLECTED : formatNumber(videos.length)

  return (
    <DetailSection position={texts.position} title={texts.title} note={`${count} · ${texts.note}`}>
      <div className="border-t border-line">
        {videos.length === 0 ? (
          <p className="px-4 py-3 text-[13px] text-ink-3">{isNotCollected ? CHANNEL_NOT_COLLECTED_VIDEOS : texts.empty}</p>
        ) : (
          <>
            {texts.caveat && <p className="px-4 py-2 text-[12.5px] text-ink-2">{texts.caveat}</p>}
            <OfficialVideoTable videos={videos.slice(0, MAX_VISIBLE_VIDEOS)} />
            {videos.length > MAX_VISIBLE_VIDEOS && (
              <div className="border-t border-line px-4 py-2">
                <ListDialogButton label={`ver todos (${formatNumber(videos.length)})`} title={`${texts.title}: ${competitor.name}`}>
                  <OfficialVideoTable videos={videos} />
                </ListDialogButton>
              </div>
            )}
          </>
        )}
      </div>
    </DetailSection>
  )
}
