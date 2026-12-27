import type { ReactNode } from 'react'
import type { ResearchReading } from '@/api/models/research'
import { NotCollectedList } from '@/layout/components/research/not-collected-list'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'

type ReadingCoverageProps = {
  reading: Pick<ResearchReading, 'notCollected'> & Partial<Omit<ResearchReading, 'notCollected'>>
  children?: ReactNode
}

export function ReadingCoverage({ reading, children }: ReadingCoverageProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 rounded-3 bg-card p-4 shadow-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-3">
        {reading.pagesOpened !== undefined && reading.webSearches !== undefined && (
          <p className="text-[13px] text-ink-2">
            <b className="mr-1.5 font-brand text-[28px] font-extrabold text-ink">{formatNumber(reading.pagesOpened)}</b>
            páginas abertas e <b className="text-ink">{formatNumber(reading.webSearches)}</b> buscas na web
          </p>
        )}
        {reading.note && <p className="text-[12.5px] text-ink-2">{reading.note}</p>}
        {children}
      </div>
      <NotCollectedList items={reading.notCollected} />
    </div>
  )
}
