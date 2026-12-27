import type { HomeMarket, MarketCompetitorsChapter } from '@/api/models/market-research'
import { EvidenceTable } from '@/layout/components/research/evidence-table'
import { formatHomeLanguage } from '@/pages/project-home/utils/format-home-language'

type HomePresenceTableProps = {
  brands: MarketCompetitorsChapter['homePresence']
  homeMarket: HomeMarket
}

export function HomePresenceTable({ brands, homeMarket }: HomePresenceTableProps) {
  const language = formatHomeLanguage(homeMarket.language)

  return (
    <EvidenceTable
      label={`Presença local: ${homeMarket.name}`}
      columns={['Marca', `Site em ${language}`, `Preço em ${homeMarket.currency}`, `Transcrição em ${language}`, `Cliente em ${homeMarket.name}`]}
      rows={brands.map((presence) => {
        const claims = [presence.site, presence.localPrice, presence.localLanguage, presence.localCustomer]
        return {
          id: presence.brand,
          cells: [presence.brand, ...claims.map((claim) => claim.text)],
          evidences: claims.flatMap((claim) => claim.evidences),
        }
      })}
    />
  )
}
