import type { CompetitorsChapter } from '@/api/models/youtube-research-chapters'
import { EvidenceTable } from '@/pages/youtube/components/study/evidence-table'

export function BrazilTable({ brands }: { brands: CompetitorsChapter['brazil'] }) {
  return (
    <EvidenceTable
      label="No Brasil"
      columns={['Marca', 'Site em português', 'Preço em reais', 'Transcrição', 'Cliente brasileiro']}
      rows={brands.map((presence) => {
        const claims = [presence.site, presence.priceInReais, presence.transcription, presence.brazilianCustomer]
        return {
          id: presence.brand,
          cells: [presence.brand, ...claims.map((claim) => claim.text)],
          evidences: claims.flatMap((claim) => claim.evidences),
        }
      })}
    />
  )
}
