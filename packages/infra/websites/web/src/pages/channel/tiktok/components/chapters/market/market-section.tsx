import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { MarketAlternatives } from '@/pages/channel/tiktok/components/chapters/market/market-alternatives'
import { MarketRules } from '@/pages/channel/tiktok/components/chapters/market/market-rules'
import { MarketSizes } from '@/pages/channel/tiktok/components/chapters/market/market-sizes'
import { MarketUsage } from '@/pages/channel/tiktok/components/chapters/market/market-usage'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { CollapsedBlock } from '@/pages/channel/tiktok/components/shared/collapsed-block'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'

const SHORTCUTS = [
  { id: 'mercado-uso', label: 'Quem usa' },
  { id: 'mercado-tamanho', label: 'Tamanho' },
  { id: 'mercado-alternativas', label: 'No lugar da ferramenta' },
  { id: 'mercado-regras', label: 'Regras' },
]

export function MarketSection() {
  const { round } = useTiktokRound()
  const { opening, usage, sizes, alternatives, rules } = round.data.market

  const parts = (
    <>
      <ChapterPart id="mercado-uso" title="Quem usa" note="quem avalia uma ferramenta não é necessariamente quem compra">
        <MarketUsage usage={usage} />
      </ChapterPart>
      <ChapterPart id="mercado-tamanho" title="Tamanho e crescimento" note="estimativas lado a lado, sem média entre elas">
        <MarketSizes sizes={sizes} />
      </ChapterPart>
      <ChapterPart
        id="mercado-alternativas"
        title="No lugar de uma ferramenta"
        note="o que a pessoa pode usar sem comprar uma nova"
      >
        <MarketAlternatives alternatives={alternatives} />
      </ChapterPart>
      <ChapterPart id="mercado-regras" title="Regras no Brasil" note="não é parecer jurídico">
        <MarketRules rules={rules} />
      </ChapterPart>
    </>
  )

  return (
    <ResearchSection id={TiktokChapterId.MARKET} title="Mercado">
      <ChapterOpening opening={opening} shortcuts={SHORTCUTS} />
      {readTiktokPages(round.data) === null ? (
        parts
      ) : (
        <CollapsedBlock
          id="mercado-detalhes"
          summary="Abrir Mercado: quem usa, tamanho, alternativas e regras"
          isChapterBlock
        >
          {parts}
        </CollapsedBlock>
      )}
    </ResearchSection>
  )
}
