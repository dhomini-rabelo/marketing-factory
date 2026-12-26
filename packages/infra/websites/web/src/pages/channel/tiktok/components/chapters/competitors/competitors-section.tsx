import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { CompetitorsAdsTable } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-ads-table'
import { CompetitorsBrazilTable } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-brazil-table'
import { CompetitorsCriticisms } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-criticisms'
import { CompetitorsPromiseMap } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-promise-map'
import { CompetitorsSheetTable } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-sheet-table'
import { CompetitorsTiktokTable } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-tiktok-table'
import { listBrands } from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'
import { COMPETITOR_PARTS } from '@/pages/channel/tiktok/components/chapters/competitors/utils/competitor-parts'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

export function CompetitorsSection() {
  const { round, competitors } = useTiktokRound()
  const { opening } = round.data.competitors
  const brandCount = listBrands(competitors, round.data.competitors).length

  return (
    <ResearchSection
      id={TiktokChapterId.COMPETITORS}
      title="Concorrentes"
      note="o que fazem no TikTok, o que dizem nos próprios sites e o que os clientes reclamam"
    >
      <ChapterOpening opening={opening} shortcuts={COMPETITOR_PARTS} />
      <ChapterPart
        id="concorrentes-tiktok"
        title="No TikTok"
        note={`O que páginas fora do TikTok contam sobre as ${brandCount} marcas. View, curtida e impressão não são cadastro nem venda.`}
      >
        <CompetitorsTiktokTable />
      </ChapterPart>
      <ChapterPart
        id="concorrentes-fichas"
        title={brandCount > 0 ? `As ${brandCount} fichas` : 'As fichas'}
        note="Abra a linha para ver tudo, com link. Preço, moeda e desconto podem mudar conforme o país de quem lê."
      >
        <CompetitorsSheetTable />
      </ChapterPart>
      <ChapterPart
        id="concorrentes-promessas"
        title="Mapa de promessas"
        note="Base: capa, preços e versões em português. Certeza média: as páginas de recurso não foram abertas."
      >
        <CompetitorsPromiseMap />
      </ChapterPart>
      <ChapterPart id="concorrentes-brasil" title="No Brasil">
        <CompetitorsBrazilTable />
      </ChapterPart>
      <ChapterPart
        id="concorrentes-criticas"
        title="Queixas que se repetem em 3 ou mais marcas"
        note="Mostra que a queixa existe, não quantas vezes acontece: poucas frases, notas baixas filtradas de propósito e amostras pequenas."
      >
        <CompetitorsCriticisms />
      </ChapterPart>
      <ChapterPart
        id="anuncios-europa"
        title="Anúncios vistos na Europa"
        note="A Biblioteca Comercial só mostra a Europa; ficam fora das contagens de Brasil e exterior."
      >
        <CompetitorsAdsTable />
      </ChapterPart>
    </ResearchSection>
  )
}
