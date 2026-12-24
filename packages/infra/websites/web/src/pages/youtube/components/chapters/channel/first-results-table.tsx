import type { YoutubeSearch } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NotMeasured } from '@/pages/seo/components/overview/not-measured'
import { ExternalLink } from '@/pages/youtube/components/external-link'
import { DataTable } from '@/pages/youtube/components/study/data-table'
import { buildVideoUrl } from '@/pages/youtube/utils/format-youtube-values'
import { OCCUPANT_LABELS } from '@/pages/youtube/utils/youtube-labels'

export function FirstResultsTable({ searches }: { searches: YoutubeSearch[] }) {
  return (
    <DataTable label="Primeiro vídeo de cada busca" columns={['Busca', 'Primeiro vídeo', 'Visualizações', 'Quem ocupa']}>
      {searches.map((search, index) => {
        const first = search.results[0]
        if (!first) return null
        return (
          <tr key={index} className="border-t border-line align-top">
            <th scope="row" className="py-1.5 pr-2 font-bold">{search.term}</th>
            <td className="py-1.5 pr-2">
              <ExternalLink href={buildVideoUrl(first.videoId)}>{first.title}</ExternalLink>
              <span className="ml-1.5 text-ink-3">{first.channelName}</span>
              {first.position > 1 && (
                <span className="block text-[11.5px] text-ink-3">
                  {first.position}º na busca: antes vem canal ou playlist, não vídeo
                </span>
              )}
            </td>
            <td className="py-1.5 pr-2 tabular-nums">
              {first.views === null ? <NotMeasured reason="Visualizações não coletadas" /> : formatNumber(first.views)}
            </td>
            <td className="py-1.5">{OCCUPANT_LABELS[first.occupant]}</td>
          </tr>
        )
      })}
    </DataTable>
  )
}
