import type { YoutubeResearch } from '@/api/models/youtube-research'
import { formatCount } from '@/pages/seo/utils/format-count'
import { LANGUAGE_LABELS } from '@/pages/youtube/utils/youtube-labels'

type SuggestionCardsProps = {
  suggestions: YoutubeResearch['suggestions']
  limit?: number
}

export function SuggestionCards({ suggestions, limit }: SuggestionCardsProps) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-3">
      {suggestions.map((suggestion, index) => {
        const hidden = limit === undefined ? 0 : Math.max(0, suggestion.items.length - limit)
        return (
          <article key={index} className="min-w-0 rounded-2 border border-line p-3">
            <h5 className="text-[13px] font-bold">{suggestion.term}</h5>
            {suggestion.language !== 'other' && <p className="text-[11.5px] text-ink-3">{LANGUAGE_LABELS[suggestion.language]}</p>}
            {suggestion.items.length === 0 ? (
              <p className="mt-1 text-[12.5px] text-ink-3">O YouTube não completou este termo.</p>
            ) : (
              <ul className="mt-1 grid gap-0.5 text-[12.5px] text-ink-2">
                {suggestion.items.slice(0, limit).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {hidden > 0 && <p className="mt-1 text-[11.5px] text-ink-3">mais {formatCount(hidden, 'termo', 'termos')}</p>}
          </article>
        )
      })}
    </div>
  )
}
