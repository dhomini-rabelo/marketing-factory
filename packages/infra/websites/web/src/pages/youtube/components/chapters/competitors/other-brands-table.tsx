import type { CompetitorsChapter } from '@/api/models/youtube-research-chapters'
import { EvidenceTable } from '@/pages/youtube/components/study/evidence-table'

export function OtherBrandsTable({ brands }: { brands: CompetitorsChapter['otherBrands'] }) {
  return (
    <EvidenceTable
      label="Marcas fora dos seis"
      columns={['Marca', 'Como aparece']}
      rows={brands.map((brand) => ({ id: brand.id, cells: [brand.name, brand.role], evidences: brand.evidences }))}
    />
  )
}
