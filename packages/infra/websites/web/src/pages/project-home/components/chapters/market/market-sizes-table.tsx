import type { MarketOverviewChapter } from '@/api/models/market-research'
import { EvidenceTable } from '@/layout/components/research/evidence-table'

export function MarketSizesTable({ sizes }: { sizes: MarketOverviewChapter['sizes'] }) {
  return (
    <EvidenceTable
      label="Tamanho e crescimento"
      columns={['Recorte', 'Ano base', 'Valor', 'Projeção', 'Crescimento']}
      rows={sizes.map((size) => ({
        id: size.id,
        cells: [size.scope, size.baseYear, size.value, size.projection ?? 'não informada', size.growth ?? 'não informado'],
        evidences: [size.evidence],
      }))}
    />
  )
}
