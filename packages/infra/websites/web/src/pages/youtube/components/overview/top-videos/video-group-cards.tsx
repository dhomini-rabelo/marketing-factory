import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { ListDialogButton } from '@/pages/youtube/components/overview/detail-lists/list-dialog-button'
import { OfficialVideoList } from '@/pages/youtube/components/overview/top-videos/official-video-list'
import { formatCoverage, readVideoGroup, type VideoGroup } from '@/pages/youtube/utils/competitor-videos'

const MAX_CARD_VIDEOS = 3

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
  const texts = GROUP_TEXTS[group]

  return (
    <div className="grid grid-cols-3 gap-3.5 px-4 pb-4 pt-1">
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
              <OfficialVideoList videos={videos.slice(0, MAX_CARD_VIDEOS)} />
            )}
            {videos.length > MAX_CARD_VIDEOS && (
              <ListDialogButton
                label={`ver todos (${formatNumber(videos.length)})`}
                title={`${texts.dialogTitle} ${competitor.name}`}
              >
                <OfficialVideoList videos={videos} />
              </ListDialogButton>
            )}
          </article>
        )
      })}
    </div>
  )
}
