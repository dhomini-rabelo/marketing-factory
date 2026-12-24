import type { YoutubeSearch } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { ExternalLink } from '@/pages/youtube/components/external-link'
import { buildVideoUrl } from '@/pages/youtube/utils/format-youtube-values'
import { LANGUAGE_LABELS, OCCUPANT_LABELS } from '@/pages/youtube/utils/youtube-labels'

const FILTER_LABELS: Record<string, string> = {
  ano: 'só o último ano',
  mes: 'só o último mês',
}

type SearchResultsProps = {
  searches: YoutubeSearch[]
}

export function SearchResults({ searches }: SearchResultsProps) {
  return (
    <ul className="grid gap-4">
      {searches.map((search, index) => (
        <li key={index}>
          <p className="text-[13px] font-bold">
            {search.term}
            <span className="ml-2 text-xs font-normal text-ink-3">
              {LANGUAGE_LABELS[search.language]}
              {search.filter && ` · ${FILTER_LABELS[search.filter] ?? search.filter}`}
            </span>
          </p>
          <ol className="mt-1 grid gap-1 text-[12.5px]">
            {search.results.map((result) => (
              <li key={result.position} className="flex gap-2 border-t border-line pt-1">
                <span className="w-6 shrink-0 text-ink-3 tabular-nums">{result.position}º</span>
                <span className="min-w-0">
                  <ExternalLink href={buildVideoUrl(result.videoId)}>{result.title}</ExternalLink>
                  <span className="block text-ink-3">
                    {result.channelName} ·{' '}
                    {result.views === null ? (
                      <NotMeasured reason="Visualizações não coletadas" />
                    ) : (
                      `${formatNumber(result.views)} visualizações`
                    )}{' '}
                    · {OCCUPANT_LABELS[result.occupant]}
                    {result.officialBrand && `: ${result.officialBrand}`}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </li>
      ))}
    </ul>
  )
}
