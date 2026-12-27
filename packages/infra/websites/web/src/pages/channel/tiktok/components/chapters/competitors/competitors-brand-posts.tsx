import type { TiktokPagesStudy } from '@/api/models/tiktok-round-data'
import { CompetitorsBrandPanel } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-brand-panel'
import { CompetitorsTimeline } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-timeline'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { listBrandReadings } from '@/pages/channel/tiktok/utils/brand-readings'

export function CompetitorsBrandPosts({ study }: { study: TiktokPagesStudy }) {
  const { competitors } = useTiktokRound()
  const brands = listBrandReadings(study, competitors)

  return (
    <>
      <ChapterPart id="concorrentes-linha" title="Quem posta, semana a semana">
        {brands.length === 0 ? (
          <p className="text-[12.5px] font-semibold text-attention">
            não coletado: nenhum perfil de marca salvo
          </p>
        ) : (
          <CompetitorsTimeline brands={brands} />
        )}
      </ChapterPart>
      {brands.length > 0 && (
        <ChapterPart id="concorrentes-marca" title="Marca por marca" note="escolha a marca">
          <CompetitorsBrandPanel brands={brands} />
        </ChapterPart>
      )}
    </>
  )
}
