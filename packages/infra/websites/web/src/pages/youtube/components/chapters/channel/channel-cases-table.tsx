import type { ChannelChapter } from '@/api/models/youtube-research-chapters'
import { EvidenceTable } from '@/pages/youtube/components/study/evidence-table'
import { FOR_BUSINESSES_LABELS } from '@/pages/youtube/utils/study-labels'

export function ChannelCasesTable({ cases }: { cases: ChannelChapter['cases'] }) {
  return (
    <EvidenceTable
      label="Casos de software"
      columns={['Empresa', 'O que foi medido', 'Vende para empresas', 'Quem conta']}
      rows={cases.map((softwareCase) => ({
        id: softwareCase.id,
        cells: [
          softwareCase.company,
          softwareCase.measured,
          FOR_BUSINESSES_LABELS[softwareCase.forBusinesses],
          softwareCase.toldBy,
        ],
        evidences: [softwareCase.evidence],
      }))}
    />
  )
}
