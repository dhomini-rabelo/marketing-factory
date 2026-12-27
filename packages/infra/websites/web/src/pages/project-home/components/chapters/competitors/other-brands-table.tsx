import type { MarketCompetitorsChapter } from '@/api/models/market-research'
import { EvidenceTable } from '@/layout/components/research/evidence-table'

export function OtherBrandsTable({ brands }: { brands: MarketCompetitorsChapter['otherBrands'] }) {
  return (
    <EvidenceTable
      label="Outras marcas"
      columns={['Marca', 'Como aparece']}
      rows={brands.map((brand) => ({ id: brand.id, cells: [brand.name, brand.role], evidences: brand.evidences }))}
    />
  )
}
