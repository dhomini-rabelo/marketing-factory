import { useState } from 'react'
import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { ModalDialog } from '@/layout/components/common/modal-dialog'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { OfficialVideoList } from '@/pages/youtube/components/overview/top-videos/official-video-list'
import {
  formatCoverage,
  MAX_VISIBLE_VIDEOS,
  readVideoGroup,
  type VideoGroup,
} from '@/pages/youtube/utils/competitor-videos'

type VideoGroupCardsProps = {
  group: VideoGroup
  competitors: YoutubeCompetitor[]
}

const GROUP_TEXTS: Record<VideoGroup, { headline: string; singularHeadline?: string; dialogTitle: string; empty: string }> = {
  outliers: {
    headline: 'vídeos fora da curva',
    singularHeadline: 'vídeo fora da curva',
    dialogTitle: 'Vídeos fora da curva de',
    empty: 'Nenhum vídeo fora da curva entre os lidos.',
  },
  everyday: {
    headline: 'views no vídeo do meio (mediana)',
    dialogTitle: 'Vídeos do dia a dia de',
    empty: 'Nenhum outro vídeo coletado neste canal.',
  },
}

export function VideoGroupCards({ group, competitors }: VideoGroupCardsProps) {
  const [openName, setOpenName] = useState<string | null>(null)
  const openCompetitor = competitors.find((competitor) => competitor.name === openName)
  const texts = GROUP_TEXTS[group]

  return (
    <div className="grid grid-cols-3 gap-3.5 px-5 pb-5 pt-1">
      {competitors.map((competitor) => {
        const videos = readVideoGroup(competitor, group)
        const headline = group === 'outliers' ? videos.length : competitor.medianViews

        return (
          <article
            key={competitor.name}
            data-competitor={competitor.name}
            className="grid min-w-0 content-start gap-2.5 rounded-2 border border-line p-3.5"
          >
            <header className="grid gap-0.5">
              <div className="flex items-baseline gap-2">
                <b className="text-[26px] font-extrabold leading-none tabular-nums">
                  {headline === null ? (
                    <NotMeasured reason="Canal sem lista de vídeos coletada." />
                  ) : (
                    formatNumber(headline)
                  )}
                </b>
                <span className="text-[12.5px] text-ink-3">
                  <b className="text-ink">{competitor.name}</b> ·{' '}
                  {headline === 1 ? (texts.singularHeadline ?? texts.headline) : texts.headline}
                </span>
              </div>
              <small className="text-[11.5px] text-ink-3">{formatCoverage(competitor)}</small>
            </header>
            {videos.length === 0 ? (
              <p className="text-[13px] text-ink-3">{texts.empty}</p>
            ) : (
              <OfficialVideoList videos={videos.slice(0, MAX_VISIBLE_VIDEOS)} />
            )}
            {videos.length > MAX_VISIBLE_VIDEOS && (
              <button
                type="button"
                className="justify-self-start text-[12.5px] font-semibold text-brand"
                onClick={() => setOpenName(competitor.name)}
              >
                ver todos ({formatNumber(videos.length)})
              </button>
            )}
          </article>
        )
      })}
      {openCompetitor && (
        <ModalDialog title={`${texts.dialogTitle} ${openCompetitor.name}`} onClose={() => setOpenName(null)}>
          <OfficialVideoList videos={readVideoGroup(openCompetitor, group)} />
        </ModalDialog>
      )}
    </div>
  )
}
