import type { MarketChapterId, MarketOverviewChapter } from '@/api/models/market-research'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { FindingPair } from '@/layout/components/research/finding-pair'
import { OPEN_ROW_NOTE } from '@/layout/utils/research/research-labels'
import type { ResearchScope } from '@/layout/utils/research/research-scope'
import { MarketAlternativesTable } from '@/pages/project-home/components/chapters/market/market-alternatives-table'
import { MarketRules } from '@/pages/project-home/components/chapters/market/market-rules'
import { MarketSizesTable } from '@/pages/project-home/components/chapters/market/market-sizes-table'

const MARKET_PARTS = [
  { id: 'mercado-uso', label: 'Quem usa' },
  { id: 'mercado-tamanho', label: 'Tamanho e crescimento' },
  { id: 'mercado-alternativas', label: 'No lugar de uma ferramenta' },
  { id: 'mercado-regras', label: 'Regras' },
]

type MarketChapterProps = {
  chapter: MarketOverviewChapter
  scope: ResearchScope<MarketChapterId>
}

export function MarketChapter({ chapter, scope }: MarketChapterProps) {
  return (
    <ChapterSection chapterId="market" scope={scope}>
      <ChapterOpening opening={chapter.opening} parts={MARKET_PARTS} />
      <ChapterPart id="mercado-uso" title="Quem usa">
        <FindingPair findings={chapter.usage} />
      </ChapterPart>
      <ChapterPart id="mercado-tamanho" title="Tamanho e crescimento" note={OPEN_ROW_NOTE}>
        <MarketSizesTable sizes={chapter.sizes} />
      </ChapterPart>
      <ChapterPart id="mercado-alternativas" title="No lugar de uma ferramenta" note={OPEN_ROW_NOTE}>
        <MarketAlternativesTable alternatives={chapter.alternatives} />
      </ChapterPart>
      <ChapterPart id="mercado-regras" title="Regras" note={OPEN_ROW_NOTE}>
        <MarketRules rules={chapter.rules} />
      </ChapterPart>
    </ChapterSection>
  )
}
