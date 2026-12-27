import { TiktokEvidenceMarket, type TiktokChannelCase } from '@/api/models/tiktok-round-data'
import { OpenTable } from '@/pages/channel/tiktok/components/shared/open-table'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [
  { label: 'Empresa', width: 210 },
  { label: 'O que mediu' },
  { label: 'Vende para empresas?', width: 130 },
  { label: 'Quem conta', width: 220 },
]

export function ChannelCases({ cases }: { cases: TiktokChannelCase[] }) {
  const { round } = useTiktokRound()
  const absence = describeWebAbsence(round)
  const lacksBrazilianCase = cases.length > 0 && !cases.some((entry) => entry.evidence.market === TiktokEvidenceMarket.BRAZIL)

  return (
    <>
      {lacksBrazilianCase && (
        <p className="text-[12.5px] font-semibold text-attention">Caso brasileiro: {absence}.</p>
      )}
      <OpenTable
        label="Casos de software"
        columns={COLUMNS}
        rows={cases.map((entry, index) => ({
          id: `${entry.company}-${index}`,
          label: entry.company,
          cells: [entry.company, entry.measured, entry.forBusinesses, entry.toldBy],
          evidences: [entry.evidence],
        }))}
        emptyText={absence}
      />
    </>
  )
}
