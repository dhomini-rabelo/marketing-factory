import type { YoutubeSearch, YoutubeSearchOccupant } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { ValueBar } from '@/pages/seo/components/seo-tab/value-bar'
import { OCCUPANT_LABELS } from '@/pages/youtube/utils/youtube-labels'

type OccupantsTableProps = {
  searches: YoutubeSearch[]
}

const OCCUPANTS: YoutubeSearchOccupant[] = ['creator', 'unclassified', 'official', 'category']
const COLUMNS = [
  { language: 'pt', label: 'Buscas em português' },
  { language: 'en', label: 'Buscas em inglês' },
] as const

export function OccupantsTable({ searches }: OccupantsTableProps) {
  const columns = COLUMNS.map((column) => {
    const results = searches.filter((search) => search.language === column.language).flatMap((search) => search.results)
    const counts = OCCUPANTS.map((occupant) => results.filter((result) => result.occupant === occupant).length)
    return { ...column, counts, max: Math.max(0, ...counts) }
  })

  return (
    <table aria-label="Quem ocupa as buscas" className="w-full border-collapse text-left text-[13px]">
      <thead>
        <tr className="bg-bg text-[11.5px] text-ink-3">
          <th className="px-4 py-1.5 font-semibold">Quem ocupa</th>
          {columns.map((column) => (
            <th key={column.language} className="w-[36%] px-4 py-1.5 font-semibold">{column.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {OCCUPANTS.map((occupant, index) => (
          <tr key={occupant} className="border-t border-line">
            <th scope="row" className="px-4 py-1.5 font-bold">{OCCUPANT_LABELS[occupant]}</th>
            {columns.map((column) => (
              <td key={column.language} className="px-4 py-1.5">
                <ValueBar value={column.counts[index]!} max={column.max} label={formatNumber(column.counts[index]!)} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
