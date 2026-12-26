import type { YoutubeTopicLanguageStats } from '@/api/models/youtube-research-topics'
import { formatCount } from '@/pages/seo/utils/format-count'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { formatPerDay } from '@/pages/youtube/utils/topic-video-values'

const MINIMUM_LANGUAGE_SAMPLE = 3

export function TopicLanguageMedian({ stats }: { stats: YoutubeTopicLanguageStats | undefined }) {
  if (!stats || stats.medianViews === null) {
    const isSampleSmall = !stats || stats.videos < MINIMUM_LANGUAGE_SAMPLE

    return (
      <NotMeasured
        reason="A mediana pede 3 vídeos ou mais com visualizações"
        label={isSampleSmall ? 'menos de 3 vídeos' : undefined}
      />
    )
  }

  return (
    <>
      {formatNumber(Math.round(stats.medianViews))} visualizações
      <p className="text-[12px] text-ink-3">{formatCount(stats.videos, 'vídeo', 'vídeos')}</p>
      {stats.medianViewsPerDay !== null && (
        <p className="text-[12px] text-ink-3">
          {formatPerDay(stats.medianViewsPerDay)} por dia ({stats.medianViewsPerDaySample} com data)
        </p>
      )}
    </>
  )
}
