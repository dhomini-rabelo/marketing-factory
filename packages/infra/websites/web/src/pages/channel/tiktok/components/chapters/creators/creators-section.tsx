import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { CreatorsMissingList } from '@/pages/channel/tiktok/components/chapters/creators/creators-missing-list'
import { CreatorsPaymentsTable } from '@/pages/channel/tiktok/components/chapters/creators/creators-payments-table'
import { CreatorsProfiles } from '@/pages/channel/tiktok/components/chapters/creators/creators-profiles'
import { CreatorsRealTable } from '@/pages/channel/tiktok/components/chapters/creators/creators-real-table'
import { CreatorsTypes } from '@/pages/channel/tiktok/components/chapters/creators/creators-types'
import { CreatorsWebMentions } from '@/pages/channel/tiktok/components/chapters/creators/creators-web-mentions'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { MarketPair } from '@/pages/channel/tiktok/components/shared/market-pair'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { MARKETS } from '@/pages/channel/tiktok/utils/markets'

const SHORTCUTS = [
  { id: 'criadores-reais', label: 'Criadores reais' },
  { id: 'criadores-faltando', label: 'O que falta confirmar' },
  { id: 'criadores-pagamentos', label: 'Quanto se paga' },
  { id: 'criadores-web', label: 'Citados na web' },
  { id: 'criadores-perfis', label: 'Perfis' },
  { id: 'criadores-tipos', label: 'Tipos' },
]

export function CreatorsSection() {
  const { round } = useTiktokRound()
  const { opening, real, payments, webMentions, cited } = round.data.creators
  const confirmed = real.filter((creator) => creator.confirmed)
  const unconfirmed = real.filter((creator) => !creator.confirmed)

  return (
    <ResearchSection id={TiktokChapterId.CREATORS} title="Criadores" note="quem publica, quanto se paga e quem a web cita">
      <ChapterOpening opening={opening} shortcuts={SHORTCUTS} />
      <ChapterPart
        id="criadores-reais"
        title="Criadores reais"
        note="Tamanho de TikTok e data confirmados em páginas fora dele. O número é o da data indicada, não o de hoje."
      >
        {MARKETS.map((market) => (
          <CreatorsRealTable key={market} market={market} creators={confirmed.filter((creator) => creator.market === market)} />
        ))}
      </ChapterPart>
      <ChapterPart id="criadores-faltando" title="O que falta confirmar" note="Não entram na lista acima enquanto faltar o que está indicado.">
        <MarketPair title="Perfis com dado faltando">
          {(market) => <CreatorsMissingList creators={unconfirmed.filter((creator) => creator.market === market)} />}
        </MarketPair>
      </ChapterPart>
      <ChapterPart
        id="criadores-pagamentos"
        title="Quanto as marcas e o mercado pagam"
        note="Programas publicados pelas próprias marcas e tabelas de preço de terceiros. Abra a linha para ver a fonte."
      >
        {MARKETS.map((market) => (
          <CreatorsPaymentsTable key={market} market={market} payments={payments.filter((payment) => payment.market === market)} />
        ))}
      </ChapterPart>
      <ChapterPart
        id="criadores-web"
        title="Citados em sites e notícias"
        note="Até 5 por mercado. Só perfis profissionais públicos; o número de seguidores é o que a fonte diz, não conferido no TikTok."
      >
        <CreatorsWebMentions mentions={webMentions} cited={cited} />
      </ChapterPart>
      <ChapterPart id="criadores-perfis" title="Perfis com um vídeo assistido" note="Abra a linha para ver o motivo.">
        <CreatorsProfiles />
      </ChapterPart>
      <ChapterPart id="criadores-tipos" title="Tipos de criador que falam da categoria">
        <CreatorsTypes />
      </ChapterPart>
    </ResearchSection>
  )
}
