import type { MarketOverviewChapter } from '@/api/models/market-research'
import { EvidenceTable } from '@/layout/components/research/evidence-table'

export function MarketAlternativesTable({ alternatives }: { alternatives: MarketOverviewChapter['alternatives'] }) {
  return (
    <EvidenceTable
      label="No lugar de uma ferramenta"
      columns={['Alternativa', 'O que faz', 'Plano', 'Idioma local', 'Limite']}
      rows={alternatives.map((alternative) => ({
        id: alternative.id,
        cells: [alternative.name, alternative.feature, alternative.plan, alternative.localLanguage, alternative.limit],
        evidences: alternative.evidences,
      }))}
    />
  )
}
