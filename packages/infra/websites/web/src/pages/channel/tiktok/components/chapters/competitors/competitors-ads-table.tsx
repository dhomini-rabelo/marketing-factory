import { CompetitorsAdsRow } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-ads-row'
import { listBrands } from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'
import { DataTable } from '@/pages/channel/tiktok/components/data-table'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [
  { label: 'Concorrente', width: 112 },
  { label: 'Anúncios vistos na Europa' },
  { label: 'Endereço no TikTok', width: 170 },
  { label: 'O que a web conta', width: 220 },
  { label: ' ', width: 22 },
]

export function CompetitorsAdsTable() {
  const { round, competitors } = useTiktokRound()
  const { competitors: study } = round.data
  const brands = listBrands(competitors, study)

  return (
    <>
      <ExampleLine evidences={study.ads.map((ad) => ad.evidence)}>
        anúncios de exemplo, para mostrar o formato da tabela.
      </ExampleLine>
      <div className="rounded-3 bg-card px-4 pb-1 pt-3 shadow-1">
        <DataTable label="Anúncios vistos na Europa" columns={COLUMNS}>
          {brands.map((brand) => (
            <CompetitorsAdsRow key={brand} brand={brand} />
          ))}
        </DataTable>
        {brands.length === 0 && <p className="text-[12.5px] font-semibold text-attention">{describeWebAbsence(round)}</p>}
      </div>
    </>
  )
}
