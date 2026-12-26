import type { YoutubeSearch } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { FirstResultsTable } from '@/pages/youtube/components/chapters/channel/first-results-table'
import { ListDialogButton } from '@/pages/youtube/components/list-dialog-button'
import { OccupantsTable } from '@/pages/youtube/components/chapters/channel/occupants-table'
import { SearchResults } from '@/pages/youtube/components/chapters/channel/search-results'

const VISIBLE_SEARCHES = 5
const CARD_CLASS_NAME = 'grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1'

function formatSeeAllLabel(searchCount: number): string {
  return searchCount === 1 ? 'ver a busca' : `ver todas as ${formatNumber(searchCount)} buscas`
}

export function SearchRanking({ searches }: { searches: YoutubeSearch[] }) {
  const portugueseFirst = [...searches].sort((first, second) => Number(second.language === 'pt') - Number(first.language === 'pt'))

  return (
    <div role="group" aria-label="Buscas coletadas" className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <div className={CARD_CLASS_NAME}>
        <h4 className="text-[13px] font-bold">Quem aparece nas primeiras posições das buscas coletadas</h4>
        {searches.length === 0 ? (
          <p className="text-[12.5px] text-ink-3">Nenhuma busca na pesquisa.</p>
        ) : (
          <OccupantsTable searches={searches} />
        )}
      </div>
      {searches.length > 0 && (
        <div className={CARD_CLASS_NAME}>
          <h4 className="text-[13px] font-bold">Primeiro vídeo de cada busca</h4>
          <FirstResultsTable searches={portugueseFirst.slice(0, VISIBLE_SEARCHES)} />
          <ListDialogButton label={formatSeeAllLabel(searches.length)} title="Buscas e o que apareceu">
            <SearchResults searches={portugueseFirst} />
          </ListDialogButton>
        </div>
      )}
    </div>
  )
}
