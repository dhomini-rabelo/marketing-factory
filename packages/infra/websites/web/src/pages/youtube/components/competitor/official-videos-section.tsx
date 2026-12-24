import type { ResearchNote, YoutubeCompetitor } from '@/api/models/youtube-research'
import { cn } from '@/layout/utils/styles'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { OfficialVideoTable } from '@/pages/youtube/components/competitor/official-video-table'
import { ListDialogButton } from '@/pages/youtube/components/overview/detail-lists/list-dialog-button'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import { MAX_VISIBLE_VIDEOS, readVideoGroup, type VideoGroup } from '@/pages/youtube/utils/competitor-videos'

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
  notes?: ResearchNote[]
}

export function OfficialVideosSection({ group, competitor, notes = [] }: OfficialVideosSectionProps) {
  const videos = readVideoGroup(competitor, group)
  const texts = GROUP_TEXTS[group]

  return (
    <OverviewSection position={texts.position} title={texts.title} note={`${formatNumber(videos.length)} · ${texts.note}`}>
      <div className="border-t border-line">
        {videos.length === 0 ? (
          <p className="px-4 py-3 text-[13px] text-ink-3">{texts.empty}</p>
        ) : (
          <>
            {texts.caveat && <p className="px-4 py-2 text-[12.5px] text-ink-2">{texts.caveat}</p>}
            <ResearchNotes notes={notes} className={cn('px-4 pb-2', texts.caveat === null && 'pt-2')} />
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
    </OverviewSection>
  )
}
