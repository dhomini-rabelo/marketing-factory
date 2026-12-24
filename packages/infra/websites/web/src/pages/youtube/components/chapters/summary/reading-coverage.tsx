import type { YoutubeResearch } from '@/api/models/youtube-research'
import type { SummaryChapter } from '@/api/models/youtube-research-chapters'
import { NotCollectedList } from '@/pages/youtube/components/chapters/summary/not-collected-list'
import { SampleCounts } from '@/pages/youtube/components/chapters/summary/sample-counts'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'

type ReadingCoverageProps = {
  sample: YoutubeResearch['sample']
  reading: SummaryChapter['reading']
}

export function ReadingCoverage({ sample, reading }: ReadingCoverageProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 rounded-3 bg-card p-4 shadow-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-3">
        <p className="text-[13px] text-ink-2">
          <b className="mr-1.5 font-brand text-[28px] font-extrabold text-ink">{formatNumber(reading.pagesOpened)}</b>
          páginas abertas e <b className="text-ink">{formatNumber(reading.webSearches)}</b> buscas na web
        </p>
        <SampleCounts sample={sample} />
      </div>
      <NotCollectedList items={reading.notCollected} />
    </div>
  )
}
