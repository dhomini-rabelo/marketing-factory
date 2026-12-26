import { TiktokEvidenceMarket, type TiktokChannelCase } from '@/api/models/tiktok-round-data'
import { OpenTable } from '@/pages/channel/tiktok/components/shared/open-table'

const COLUMNS = [
  { label: 'Empresa', width: 210 },
  { label: 'O que mediu' },
  { label: 'Vende para empresas?', width: 130 },
  { label: 'Quem conta', width: 220 },
]

export function ChannelCases({ cases }: { cases: TiktokChannelCase[] }) {
  const lacksBrazilianCase = cases.length > 0 && !cases.some((entry) => entry.evidence.market === TiktokEvidenceMarket.BRAZIL)

  return (
    <>
      {lacksBrazilianCase && (
        <p className="text-[12.5px] font-semibold text-attention">Caso brasileiro: não achado nas páginas abertas.</p>
      )}
      <OpenTable
        label="Casos de software"
        columns={COLUMNS}
        rows={cases.map((entry, index) => ({
          id: `${entry.company}-${index}`,
          cells: [entry.company, entry.measured, entry.forBusinesses, entry.toldBy],
          evidences: [entry.evidence],
        }))}
        emptyText="não achado nas páginas abertas"
      />
    </>
  )
}
