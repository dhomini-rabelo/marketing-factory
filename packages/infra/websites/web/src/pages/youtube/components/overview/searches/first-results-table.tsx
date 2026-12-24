import type { YoutubeSearch } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { ExternalLink } from '@/pages/youtube/components/external-link'
import { buildVideoUrl } from '@/pages/youtube/utils/format-youtube-values'
import { OCCUPANT_LABELS } from '@/pages/youtube/utils/youtube-labels'

type FirstResultsTableProps = {
  searches: YoutubeSearch[]
}

export function FirstResultsTable({ searches }: FirstResultsTableProps) {
  return (
    <table aria-label="Primeiro vídeo de cada busca" className="w-full border-collapse text-left text-[12.5px]">
      <thead>
        <tr className="bg-bg text-[11.5px] text-ink-3">
          <th className="px-4 py-1.5 font-semibold">Busca</th>
          <th className="px-2 py-1.5 font-semibold">Primeiro vídeo</th>
          <th className="px-2 py-1.5 text-right font-semibold">Visualizações</th>
          <th className="px-4 py-1.5 font-semibold">Quem ocupa</th>
        </tr>
      </thead>
      <tbody>
        {searches.map((search, index) => {
          const first = search.results[0]
          if (!first) return null
          return (
            <tr key={index} className="border-t border-line align-top">
              <th scope="row" className="px-4 py-1.5 font-bold">{search.term}</th>
              <td className="px-2 py-1.5">
                <ExternalLink href={buildVideoUrl(first.videoId)}>{first.title}</ExternalLink>
                <span className="ml-1.5 text-ink-3">{first.channelName}</span>
                {first.position > 1 && (
                  <span className="block text-[11.5px] text-ink-3">
                    {first.position}º na busca: antes vem canal ou playlist, não vídeo
                  </span>
                )}
              </td>
              <td className="px-2 py-1.5 text-right tabular-nums">
                {first.views === null ? <NotMeasured reason="Visualizações não coletadas" /> : formatNumber(first.views)}
              </td>
              <td className="px-4 py-1.5">{OCCUPANT_LABELS[first.occupant]}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
