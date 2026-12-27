import type { MarketResearch } from '@/api/models/market-research'
import { ResearchDocument } from '@/layout/components/research/research-document'
import { formatCalendarDate } from '@/layout/utils/format-calendar-date'
import { ResearchGaps } from '@/pages/project-home/components/advanced-research/research-gaps'
import { MarketResearchPromptPanel } from '@/pages/project-home/components/advanced-research/research-prompts/market-research-prompt-panel'
import { CompetitorsChapter } from '@/pages/project-home/components/chapters/competitors/competitors-chapter'
import { CustomersChapter } from '@/pages/project-home/components/chapters/customers/customers-chapter'
import { MarketChapter } from '@/pages/project-home/components/chapters/market/market-chapter'
import { SummaryChapter } from '@/pages/project-home/components/chapters/summary/summary-chapter'
import { buildMarketResearchScope } from '@/pages/project-home/utils/build-market-research-scope'
import { MARKET_CHAPTER_ORDER, MARKET_CHAPTERS } from '@/pages/project-home/utils/market-chapters'

export function MarketResearchChapters({ research }: { research: MarketResearch }) {
  const { summary, market, customers, competitors } = research.chapters
  const scope = buildMarketResearchScope(research.homeMarket)
  const savedChapters = MARKET_CHAPTER_ORDER.filter((chapterId) => research.chapters[chapterId] !== null)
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
      <ResearchGaps chapters={research.chapters} />
      <MarketResearchPromptPanel chapters={research.chapters} />
      {summary && <SummaryChapter chapter={summary.data} scope={scope} />}
      {market && <MarketChapter chapter={market.data} scope={scope} />}
      {customers && <CustomersChapter chapter={customers.data} scope={scope} />}
      {competitors && <CompetitorsChapter chapter={competitors.data} scope={scope} homeMarket={research.homeMarket} />}
    </ResearchDocument>
  )
}
