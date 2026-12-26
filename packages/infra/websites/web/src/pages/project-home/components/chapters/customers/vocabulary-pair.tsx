import type { MarketCustomersChapter } from '@/api/models/market-research'
import { useResearchScope } from '@/layout/contexts/research-scope-context'
import { VocabularyList } from '@/pages/project-home/components/chapters/customers/vocabulary-list'

export function VocabularyPair({ vocabulary }: { vocabulary: MarketCustomersChapter['vocabulary'] }) {
  const { markets } = useResearchScope()

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {[markets.home, markets.abroad].map((market) => (
        <VocabularyList
          key={market.key}
          heading={market.label}
          expressions={vocabulary.filter((entry) => entry.market === market.key)}
        />
      ))}
    </div>
  )
}
