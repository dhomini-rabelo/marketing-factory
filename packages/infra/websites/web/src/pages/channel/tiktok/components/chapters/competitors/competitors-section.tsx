import { TiktokChapterId } from '@/api/models/tiktok-round-data'
import { CompetitorsAdsTable } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-ads-table'
import { CompetitorsBrandPosts } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-brand-posts'
import { CompetitorsBrazilTable } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-brazil-table'
import { CompetitorsCriticisms } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-criticisms'
import { CompetitorsPromiseMap } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-promise-map'
import { CompetitorsSheetTable } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-sheet-table'
import { CompetitorsTiktokTable } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-tiktok-table'
import {
  BRAND_POSTS_CHAPTER,
  COMPETITOR_CHAPTER,
} from '@/pages/channel/tiktok/components/chapters/competitors/utils/competitor-parts'
import { ResearchSection } from '@/pages/channel/tiktok/components/research-section'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { readTiktokPages } from '@/pages/channel/tiktok/utils/brand-readings'

export function CompetitorsSection() {
  const { round, hasCompetitorsError } = useTiktokRound()
  const { opening } = round.data.competitors
  const study = readTiktokPages(round.data)
  const chapter = study ? BRAND_POSTS_CHAPTER : COMPETITOR_CHAPTER

  return (
    <ResearchSection
      id={TiktokChapterId.COMPETITORS}
      title="Concorrentes"
      note={chapter.note}
    >
      <ChapterOpening opening={opening} shortcuts={chapter.shortcuts} />
      {hasCompetitorsError && (
        <p role="alert" className="text-[12.5px] font-semibold text-attention">
          Não foi possível carregar os concorrentes do projeto. Marcas aprovadas sem nenhum achado podem faltar nas tabelas.
        </p>
      )}
      {study && <CompetitorsBrandPosts study={study} />}
      <ChapterPart
        id="concorrentes-tiktok"
        title="No TikTok"
        note="O que páginas fora do TikTok contam sobre as marcas. View, curtida e impressão não são cadastro nem venda."
      >
        {round.data.scriptVersion === undefined && (
          <p className="text-[12.5px] font-semibold text-attention">
            esta rodada não coletou o TikTok dos concorrentes
          </p>
        )}
        <CompetitorsTiktokTable />
      </ChapterPart>
      <ChapterPart
        id="concorrentes-fichas"
        title="Fichas dos concorrentes"
        note="Abra a linha para ver tudo, com link. Preço, moeda e desconto podem mudar conforme o país de quem lê."
      >
        <CompetitorsSheetTable />
      </ChapterPart>
      <ChapterPart id="concorrentes-promessas" title="Mapa de promessas">
        <CompetitorsPromiseMap />
      </ChapterPart>
      <ChapterPart id="concorrentes-brasil" title="No Brasil">
        <CompetitorsBrazilTable />
      </ChapterPart>
      <ChapterPart
        id="concorrentes-criticas"
        title="Queixas que se repetem em 3 ou mais marcas"
        note="Mostra que a queixa existe, não quantas vezes acontece."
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
