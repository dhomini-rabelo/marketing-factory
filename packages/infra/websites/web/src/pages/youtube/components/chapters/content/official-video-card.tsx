import { useState } from 'react'
import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { ModalDialog } from '@/layout/components/common/modal-dialog'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { OfficialVideoList } from '@/pages/youtube/components/chapters/content/official-video-list'
import {
  CHANNEL_NOT_COLLECTED_VIDEOS,
  formatCoverage,
  readVideoGroup,
  type VideoGroup,
} from '@/pages/youtube/utils/competitor-videos'

const MAX_CARD_VIDEOS = 3

type OfficialVideoCardProps = {
  group: VideoGroup
  competitor: YoutubeCompetitor
}

const CARD_TEXTS: Record<VideoGroup, { headline: string; singularHeadline?: string; dialogTitle: string; empty: string }> = {
  outliers: {
    headline: 'vídeos acima do normal',
    singularHeadline: 'vídeo acima do normal',
    dialogTitle: 'Vídeos acima do normal de',
    empty: 'Nenhum vídeo acima do normal entre os lidos.',
  },
  everyday: {
    headline: 'mediana de visualizações',
    dialogTitle: 'Vídeos do dia a dia de',
    empty: 'Nenhum outro vídeo coletado neste canal.',
  },
}

export function OfficialVideoCard({ group, competitor }: OfficialVideoCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const texts = CARD_TEXTS[group]
  const videos = readVideoGroup(competitor, group)
  const isNotCollected = competitor.videosListed === null
  const outlierCount = isNotCollected ? null : videos.length
  const headline = group === 'outliers' ? outlierCount : competitor.medianViews

  return (
    <article data-competitor={competitor.name} className="grid min-w-0 content-start gap-2.5 rounded-2 border border-line p-3">
      <header className="grid gap-0.5">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <b className="text-[22px] font-extrabold leading-none tabular-nums">
            {headline === null ? <NotMeasured reason="Canal sem lista de vídeos coletada." /> : formatNumber(headline)}
          </b>
          <span className="text-[12.5px] text-ink-3">
            <b className="text-ink">{competitor.name}</b> ·{' '}
            {headline === 1 ? (texts.singularHeadline ?? texts.headline) : texts.headline}
          </span>
        </div>
        <small className="text-[11.5px] text-ink-3">{formatCoverage(competitor)}</small>
      </header>
      {videos.length === 0 ? (
        <p className="text-[13px] text-ink-3">{isNotCollected ? CHANNEL_NOT_COLLECTED_VIDEOS : texts.empty}</p>
      ) : (
        <OfficialVideoList videos={videos.slice(0, MAX_CARD_VIDEOS)} />
      )}
      {videos.length > MAX_CARD_VIDEOS && (
        <button type="button" className="justify-self-start text-[12.5px] font-semibold text-brand" onClick={() => setIsDialogOpen(true)}>
          ver todos ({formatNumber(videos.length)})
        </button>
      )}
      {isDialogOpen && (
        <ModalDialog title={`${texts.dialogTitle} ${competitor.name}`} onClose={() => setIsDialogOpen(false)}>
          <OfficialVideoList videos={videos} />
        </ModalDialog>
      )}
    </article>
  )
}
