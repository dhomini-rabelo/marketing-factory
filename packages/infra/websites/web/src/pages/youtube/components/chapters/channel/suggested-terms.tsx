import type { YoutubeResearch } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { ListDialogButton } from '@/pages/youtube/components/chapters/channel/list-dialog-button'
import { SuggestionCards } from '@/pages/youtube/components/chapters/channel/suggestion-cards'

const VISIBLE_TERMS = 5
const VISIBLE_ITEMS_PER_TERM = 4

export function SuggestedTerms({ suggestions }: { suggestions: YoutubeResearch['suggestions'] }) {
  const itemCount = suggestions.reduce((total, suggestion) => total + suggestion.items.length, 0)

  return (
    <div role="group" aria-label="Termos sugeridos" className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
      <h4 className="text-[13px] font-bold">O que o YouTube completa ao digitar</h4>
      <p className="text-[12px] text-ink-3">Mostra como se escreve a busca, não quantas pessoas procuram.</p>
      {suggestions.length === 0 ? (
        <p className="text-[12.5px] text-ink-3">Nenhum termo coletado na pesquisa.</p>
      ) : (
        <>
          <SuggestionCards suggestions={suggestions.slice(0, VISIBLE_TERMS)} limit={VISIBLE_ITEMS_PER_TERM} />
          <ListDialogButton label={`ver a lista completa (${formatNumber(itemCount)})`} title="O que o YouTube completa ao digitar">
            <SuggestionCards suggestions={suggestions} />
          </ListDialogButton>
        </>
      )}
    </div>
  )
}
