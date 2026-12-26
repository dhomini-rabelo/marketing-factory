import type { CreatorsChapter } from '@/api/models/youtube-research-chapters'
import { EvidenceTable } from '@/layout/components/research/evidence-table'
import { useResearchScope } from '@/layout/contexts/research-scope-context'
import { formatMarket } from '@/layout/utils/research/research-scope'

export function PaymentsTable({ payments }: { payments: CreatorsChapter['payments'] }) {
  const { markets } = useResearchScope()

  return (
    <EvidenceTable
      label="Quanto se paga"
      columns={['Quem paga', 'Rede', 'Valor', 'Regra', 'Mercado']}
      rows={payments.map((payment) => ({
        id: payment.id,
        cells: [payment.payer, payment.network, payment.value, payment.rule, formatMarket(markets, payment.market)],
        evidences: [payment.evidence],
      }))}
    />
  )
}
