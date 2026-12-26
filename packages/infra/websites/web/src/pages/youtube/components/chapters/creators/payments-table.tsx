import type { CreatorsChapter } from '@/api/models/youtube-research-chapters'
import { EvidenceTable } from '@/layout/components/research/evidence-table'
import { EVIDENCE_MARKET_LABELS } from '@/pages/youtube/utils/study-labels'

export function PaymentsTable({ payments }: { payments: CreatorsChapter['payments'] }) {
  return (
    <EvidenceTable
      label="Quanto se paga"
      columns={['Quem paga', 'Rede', 'Valor', 'Regra', 'Mercado']}
      rows={payments.map((payment) => ({
        id: payment.id,
        cells: [payment.payer, payment.network, payment.value, payment.rule, EVIDENCE_MARKET_LABELS[payment.market]],
        evidences: [payment.evidence],
      }))}
    />
  )
}
