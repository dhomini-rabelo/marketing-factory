import type { YoutubeResearch } from '@/api/models/youtube-research'
import { MarketAlternativesTable } from '@/pages/youtube/components/chapters/market/market-alternatives-table'
import { MarketRules } from '@/pages/youtube/components/chapters/market/market-rules'
import { MarketSizesTable } from '@/pages/youtube/components/chapters/market/market-sizes-table'
import { ChapterOpening } from '@/layout/components/research/chapter-opening'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { ChapterSection } from '@/layout/components/research/chapter-section'
import { FindingPair } from '@/layout/components/research/finding-pair'
import { OPEN_ROW_NOTE } from '@/layout/utils/research/research-labels'
import { YOUTUBE_RESEARCH_SCOPE } from '@/pages/youtube/utils/youtube-research-scope'

const MARKET_PARTS = [
  { id: 'mercado-uso', label: 'Quem usa' },
  { id: 'mercado-tamanho', label: 'Tamanho e crescimento' },
  { id: 'mercado-alternativas', label: 'No lugar de uma ferramenta' },
  { id: 'mercado-regras', label: 'Regras' },
]

export function MarketChapter({ research }: { research: YoutubeResearch }) {
  const { market } = research.chapters

  return (
    <ChapterSection chapterId="market" scope={YOUTUBE_RESEARCH_SCOPE}>
      <ChapterOpening opening={market.opening} parts={MARKET_PARTS} />
      <ChapterPart id="mercado-uso" title="Quem usa">
        <FindingPair findings={market.usage} />
      </ChapterPart>
      <ChapterPart id="mercado-tamanho" title="Tamanho e crescimento" note={OPEN_ROW_NOTE}>
        <MarketSizesTable sizes={market.sizes} />
      </ChapterPart>
      <ChapterPart id="mercado-alternativas" title="No lugar de uma ferramenta" note={OPEN_ROW_NOTE}>
        <MarketAlternativesTable alternatives={market.alternatives} />
      </ChapterPart>
      <ChapterPart id="mercado-regras" title="Regras" note={OPEN_ROW_NOTE}>
        <MarketRules rules={market.rules} />
      </ChapterPart>
    </ChapterSection>
  )
}
