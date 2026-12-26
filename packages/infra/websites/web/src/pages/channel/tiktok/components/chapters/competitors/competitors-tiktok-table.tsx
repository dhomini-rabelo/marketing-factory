import { CompetitorsTiktokRow } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-tiktok-row'
import {
  findTiktokEntry,
  listBrands,
} from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [
  { label: 'Marca', width: 120 },
  { label: 'Situação', width: 130 },
  { label: 'O que faz' },
  { label: 'Números · quem declarou', width: 220 },
  { label: ' ', width: 62 },
]

export function CompetitorsTiktokTable() {
  const { round, competitors } = useTiktokRound()
  const { competitors: study } = round.data
  const brands = listBrands(competitors, study)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-3 bg-card px-4 py-3 shadow-1">
      <p>
        <SourceMark kind="web" />
      </p>
      <WideTable label="Concorrentes no TikTok" columns={COLUMNS}>
        {brands.map((brand) => (
          <CompetitorsTiktokRow key={brand} entry={findTiktokEntry(study.onTikTok, round, brand)} />
        ))}
      </WideTable>
      {brands.length === 0 && <p className="text-[12.5px] font-semibold text-attention">{describeWebAbsence(round)}</p>}
    </div>
  )
}
