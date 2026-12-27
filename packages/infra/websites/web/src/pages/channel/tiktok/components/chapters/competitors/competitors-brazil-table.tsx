import { CompetitorsBrazilRow } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-brazil-row'
import { listBrands } from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'
import { describeReadDates } from '@/pages/channel/tiktok/components/chapters/competitors/utils/describe-read-dates'
import { DataTable } from '@/pages/channel/tiktok/components/data-table'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [
  { label: 'Marca', width: 90 },
  { label: 'Site em português' },
  { label: 'Preço em real', width: 110 },
  { label: 'Transcreve português', width: 140 },
  { label: 'Suporte em português', width: 160 },
  { label: 'Caso ou dado do Brasil', width: 190 },
  { label: ' ', width: 62 },
]

export function CompetitorsBrazilTable() {
  const { round, competitors } = useTiktokRound()
  const brands = listBrands(competitors, round.data.competitors)
  const readDates = describeReadDates(round.data.competitors.brazil)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-3 bg-card px-4 pb-1 pt-3 shadow-1">
      <p className="flex items-center gap-2 text-[12px] text-ink-3">
        <SourceMark kind="web" /> {readDates && `${readDates}; `}o link de cada marca está em “fontes”.
      </p>
      <DataTable label="Concorrentes no Brasil" columns={COLUMNS}>
        {brands.map((brand) => (
          <CompetitorsBrazilRow key={brand} brand={brand} />
        ))}
      </DataTable>
      {brands.length === 0 && <p className="text-[12.5px] font-semibold text-attention">{describeWebAbsence(round)}</p>}
    </div>
  )
}
