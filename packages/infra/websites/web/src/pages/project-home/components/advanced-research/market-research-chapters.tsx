import type { MarketResearch } from '@/api/models/market-research'
import { ResearchDocument } from '@/layout/components/research/research-document'
import { formatCalendarDate } from '@/layout/utils/format-calendar-date'
import { MissingChapters } from '@/pages/project-home/components/advanced-research/missing-chapters'
import { CustomersChapter } from '@/pages/project-home/components/chapters/customers/customers-chapter'
import { MarketChapter } from '@/pages/project-home/components/chapters/market/market-chapter'
import { buildMarketResearchScope } from '@/pages/project-home/utils/build-market-research-scope'
import { DISPLAYED_MARKET_CHAPTERS, MARKET_CHAPTERS } from '@/pages/project-home/utils/market-chapters'

export function MarketResearchChapters({ research }: { research: MarketResearch }) {
  const { market, customers } = research.chapters
  const scope = buildMarketResearchScope(research.homeMarket)
  const savedChapters = DISPLAYED_MARKET_CHAPTERS.filter((chapterId) => research.chapters[chapterId] !== null)
  const lastResearchedAt = Object.values(research.chapters)
    .flatMap((chapter) => (chapter ? [chapter.researchedAt] : []))
    .sort()
    .at(-1)

  return (
    <ResearchDocument
      chapters={savedChapters.map((chapterId) => MARKET_CHAPTERS[chapterId])}
      barContent={
        <>
          {lastResearchedAt && (
            <span>
              Pesquisada em <b>{formatCalendarDate(lastResearchedAt)}</b>
            </span>
          )}
          <span>· {research.homeMarket.name}</span>
        </>
      }
    >
      <MissingChapters chapters={research.chapters} />
      {market && <MarketChapter chapter={market.data} scope={scope} />}
      {customers && <CustomersChapter chapter={customers.data} scope={scope} />}
    </ResearchDocument>
  )
}
