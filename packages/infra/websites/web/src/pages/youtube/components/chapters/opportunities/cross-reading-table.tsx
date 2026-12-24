import type { OpportunitiesChapter } from '@/api/models/youtube-research-chapters'
import { CrossReadingMarket } from '@/pages/youtube/components/chapters/opportunities/cross-reading-market'
import { STUDY_MARKETS } from '@/pages/youtube/utils/study-labels'

export function CrossReadingTable({ crossReading }: { crossReading: OpportunitiesChapter['crossReading'] }) {
  return (
    <>
      {STUDY_MARKETS.map((market) => (
        <CrossReadingMarket key={market} market={market} rows={crossReading.filter((row) => row.market === market)} />
      ))}
    </>
  )
}
