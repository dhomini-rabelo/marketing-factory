import { TiktokChapterId, TiktokCustomerPointKind } from '@/api/models/tiktok-round-data'
import { CustomersBlockers } from '@/pages/channel/tiktok/components/chapters/customers/customers-blockers'
import { CustomersPointsPair } from '@/pages/channel/tiktok/components/chapters/customers/customers-points-pair'
import { CustomersVocabulary } from '@/pages/channel/tiktok/components/chapters/customers/customers-vocabulary'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { CollapsedBlock } from '@/pages/channel/tiktok/components/shared/collapsed-block'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'
import { MARKET_LABELS, MARKETS } from '@/pages/channel/tiktok/utils/markets'

const SHORTCUTS = [
  { id: 'clientes-desejos', label: 'O que querem' },
  { id: 'clientes-queixas', label: 'Do que reclamam' },
  { id: 'clientes-trocas', label: 'Por que trocam' },
  { id: 'clientes-palavras', label: 'Palavras' },
]

export function CustomersSection() {
  const { round } = useTiktokRound()
  const { opening, points, vocabulary, blockers } = round.data.customers
  const brands = round.data.competitors.sheets.map((sheet) => sheet.name)

  const parts = (
    <>
      <ChapterPart id="clientes-desejos" title="O que querem" note="abra a linha para ler as frases">
        <CustomersPointsPair points={points} kind={TiktokCustomerPointKind.DESIRE} brands={brands} />
      </ChapterPart>
      <ChapterPart id="clientes-queixas" title="Do que reclamam" note="mostra que a queixa existe, não a frequência">
        <CustomersPointsPair points={points} kind={TiktokCustomerPointKind.COMPLAINT} brands={brands} />
      </ChapterPart>
      <ChapterPart id="clientes-trocas" title="Por que trocam ou desistem">
        <CustomersPointsPair points={points} kind={TiktokCustomerPointKind.SWITCH_REASON} brands={brands} />
        <CustomersBlockers blockers={blockers} />
      </ChapterPart>
      <ChapterPart
        id="clientes-palavras"
        title="Com que palavras"
        note="cliente é frase de avaliação ou tópico; o resto é imprensa, produto ou instituição"
      >
        <div className="grid grid-cols-2 gap-3">
          {MARKETS.map((market) => (
            <CustomersVocabulary
              key={market}
              heading={MARKET_LABELS[market]}
              market={market}
              expressions={vocabulary.filter((entry) => entry.market === market)}
            />
          ))}
        </div>
      </ChapterPart>
    </>
  )

  return (
    <ResearchSection id={TiktokChapterId.CUSTOMERS} title="Clientes">
      <ChapterOpening opening={opening} shortcuts={SHORTCUTS} />
      {readTiktokPages(round.data) === null ? (
        parts
      ) : (
        <CollapsedBlock
          id="clientes-detalhes"
          summary="Abrir Clientes: o que querem, do que reclamam, por que trocam e com que palavras"
          isChapterBlock
        >
          {parts}
        </CollapsedBlock>
      )}
    </ResearchSection>
  )
}
