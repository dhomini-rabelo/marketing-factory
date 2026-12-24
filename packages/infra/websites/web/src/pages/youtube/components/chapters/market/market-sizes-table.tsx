import type { MarketChapter } from '@/api/models/youtube-research-chapters'
import { EvidenceTable } from '@/pages/youtube/components/study/evidence-table'

export function MarketSizesTable({ sizes }: { sizes: MarketChapter['sizes'] }) {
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
