import type { CustomersChapter } from '@/api/models/youtube-research-chapters'
import { VocabularyList } from '@/pages/youtube/components/chapters/customers/vocabulary-list'
import { MARKET_LABELS, STUDY_MARKETS } from '@/pages/youtube/utils/study-labels'

export function VocabularyPair({ vocabulary }: { vocabulary: CustomersChapter['vocabulary'] }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {STUDY_MARKETS.map((market) => (
        <VocabularyList
          key={market}
          heading={MARKET_LABELS[market]}
          expressions={vocabulary.filter((entry) => entry.market === market)}
        />
      ))}
    </div>
  )
}
