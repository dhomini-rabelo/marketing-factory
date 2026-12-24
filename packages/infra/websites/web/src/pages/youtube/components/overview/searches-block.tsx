import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { BlockPart } from '@/pages/youtube/components/overview/detail-lists/block-part'
import { ListDialogButton } from '@/pages/youtube/components/overview/detail-lists/list-dialog-button'
import { FirstResultsTable } from '@/pages/youtube/components/overview/searches/first-results-table'
import { OccupantsTable } from '@/pages/youtube/components/overview/searches/occupants-table'
import { SearchResults } from '@/pages/youtube/components/overview/searches/search-results'
import { SuggestionCards } from '@/pages/youtube/components/overview/searches/suggestion-cards'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import type { YoutubeBlockProps } from '@/pages/youtube/utils/youtube-block'

const VISIBLE_SEARCHES = 8
const VISIBLE_SUGGESTIONS_PER_TERM = 4

export function SearchesBlock({ research }: YoutubeBlockProps) {
  const { searches, suggestions, notes, sample } = research
  const portugueseFirst = [...searches].sort((first, second) => Number(second.language === 'pt') - Number(first.language === 'pt'))
  const suggestionCount = suggestions.reduce((total, suggestion) => total + suggestion.items.length, 0)

  return (
    <OverviewSection position={7} title="Buscas e sugestões" note="quem aparece quando se procura e como as pessoas escrevem a busca">
      <BlockPart
        title="Quem ocupa as cinco primeiras posições"
        note={`posições somadas de ${formatNumber(searches.length)} buscas com vídeo, de ${formatNumber(sample.searches)} feitas · foto do dia da coleta`}
      >
        {searches.length === 0 ? (
          <p className="px-4 pb-3 text-[13px] text-ink-3">Nenhuma busca na pesquisa.</p>
        ) : (
          <>
            <OccupantsTable searches={searches} />
            <ResearchNotes notes={notes.searches} className="border-t border-line px-4 py-3" />
          </>
        )}
      </BlockPart>
      {searches.length > 0 && (
        <BlockPart title="Primeiro lugar" note="as buscas em português vêm antes">
          <FirstResultsTable searches={portugueseFirst.slice(0, VISIBLE_SEARCHES)} />
          <div className="border-t border-line px-4 py-2">
            <ListDialogButton label={`ver todas as ${formatNumber(searches.length)} buscas`} title="Buscas e o que apareceu">
              <SearchResults searches={portugueseFirst} />
            </ListDialogButton>
          </div>
        </BlockPart>
      )}
      <BlockPart
        title="O que o YouTube sugere ao digitar"
        note={notes.suggestions.length === 0 ? 'mostra como se escreve a busca, não quantas pessoas procuram' : undefined}
      >
        {suggestions.length === 0 ? (
          <p className="px-4 pb-3 text-[13px] text-ink-3">Nenhuma sugestão na pesquisa.</p>
        ) : (
          <div className="grid gap-2.5 px-4 pb-4">
            <ResearchNotes notes={notes.suggestions} />
            <SuggestionCards suggestions={suggestions} limit={VISIBLE_SUGGESTIONS_PER_TERM} />
            <div>
              <ListDialogButton label={`ver todas as ${formatNumber(suggestionCount)} sugestões`} title="Sugestões do YouTube">
                <SuggestionCards suggestions={suggestions} />
              </ListDialogButton>
            </div>
          </div>
        )}
      </BlockPart>
    </OverviewSection>
  )
}
