import { CompetitorsSheetRow } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-sheet-row'
import {
  isSameBrand,
  listBrands,
} from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'
import { DataTable } from '@/pages/channel/tiktok/components/data-table'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [
  { label: 'Marca', width: 150 },
  { label: 'Promessa' },
  { label: 'Português', width: 270 },
  { label: 'Preço por usuário/mês', width: 220 },
  { label: ' ', width: 62 },
]

export function CompetitorsSheetTable() {
  const { round, competitors } = useTiktokRound()
  const study = round.data.competitors
  const brands = listBrands(competitors, study)

  return (
    <div className="rounded-3 bg-card px-4 pb-1 pt-3 shadow-1 max-md:min-w-[860px]">
      <DataTable label="Fichas dos concorrentes" columns={COLUMNS}>
        {brands.map((brand) => (
          <CompetitorsSheetRow key={brand} brand={brand} sheet={study.sheets.find((sheet) => isSameBrand(sheet.name, brand))} />
        ))}
      </DataTable>
      {brands.length === 0 && <p className="py-2 text-[12.5px] font-semibold text-attention">{describeWebAbsence(round)}</p>}
    </div>
  )
}
