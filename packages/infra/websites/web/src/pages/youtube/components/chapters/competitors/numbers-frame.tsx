import type { YoutubeCompetitor } from '@/api/models/youtube-research'
import { MetricBlock } from '@/pages/seo/components/overview/metric-block'
import type { OverviewColumn } from '@/pages/seo/utils/overview-columns'
import { toMetricCompetitor } from '@/pages/youtube/utils/metric-competitor'
import { YOUTUBE_CONFIDENCE_TEXTS } from '@/pages/youtube/utils/youtube-confidence'

type NumbersFrameProps = {
  title: string
  subtitle: string
  competitors: YoutubeCompetitor[]
  columns: OverviewColumn[]
}

export function NumbersFrame({ title, subtitle, competitors, columns }: NumbersFrameProps) {
  return (
    <div role="region" aria-label={title} tabIndex={0} className="min-w-0 overflow-x-auto rounded-3 bg-card shadow-1">
      {competitors.length === 0 ? (
        <p className="p-3 text-[12.5px] text-ink-3">{title}: nenhum concorrente na pesquisa.</p>
      ) : (
        <div className="min-w-[1080px]">
          <MetricBlock
            title={title}
            subtitle={subtitle}
            competitors={competitors.map(toMetricCompetitor)}
            columns={columns}
            confidenceTexts={YOUTUBE_CONFIDENCE_TEXTS}
          />
        </div>
      )}
    </div>
  )
}
