import type { MarketChapter } from '@/api/models/youtube-research-chapters'
import { EvidenceTable } from '@/pages/youtube/components/study/evidence-table'

export function MarketAlternativesTable({ alternatives }: { alternatives: MarketChapter['alternatives'] }) {
  return (
    <EvidenceTable
      label="No lugar de uma ferramenta"
      columns={['Alternativa', 'O que faz', 'Plano', 'Português', 'Limite']}
      rows={alternatives.map((alternative) => ({
        id: alternative.id,
        cells: [alternative.name, alternative.feature, alternative.plan, alternative.portuguese, alternative.limit],
        evidences: alternative.evidences,
      }))}
    />
  )
}
