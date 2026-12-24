import type { YoutubeResearch } from '@/api/models/youtube-research'
import { formatCalendarDate, formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { formatCount } from '@/pages/seo/utils/format-count'

type ResearchHeaderProps = {
  research: YoutubeResearch
}

export function ResearchHeader({ research }: ResearchHeaderProps) {
  const officialVideos = research.competitors.reduce((total, competitor) => total + competitor.videos.length, 0)

  return (
    <p data-secao="barra" className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-2">
      <span>
        Coletada em <b>{formatCalendarDate(research.collectedAt)}</b>
      </span>
      <span>{formatCount(research.competitors.length, 'concorrente', 'concorrentes')}</span>
      <span>{formatNumber(officialVideos)} vídeos dos canais deles</span>
      <span>{formatNumber(research.videos.length)} vídeos de terceiros</span>
      <span>{formatNumber(research.creators.length)} criadores</span>
      <span>{formatNumber(research.sample.commentsAnalyzed)} comentários analisados</span>
    </p>
  )
}
