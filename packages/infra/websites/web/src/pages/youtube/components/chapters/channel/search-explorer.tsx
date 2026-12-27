import type { YoutubeResearch } from '@/api/models/youtube-research'
import { SearchRanking } from '@/pages/youtube/components/chapters/channel/search-ranking'
import { SuggestedTerms } from '@/pages/youtube/components/chapters/channel/suggested-terms'

type SearchExplorerProps = Pick<YoutubeResearch, 'searches' | 'suggestions'>

export function SearchExplorer({ searches, suggestions }: SearchExplorerProps) {
  return (
    <>
      <SearchRanking searches={searches} />
      <SuggestedTerms suggestions={suggestions} />
    </>
  )
}
