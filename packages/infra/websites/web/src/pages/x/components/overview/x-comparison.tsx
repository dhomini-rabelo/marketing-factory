import { XComparisonPosts } from '@/pages/x/components/overview/x-comparison-posts'
import { XComparisonRow } from '@/pages/x/components/overview/x-comparison-row'
import { XOverviewSection } from '@/pages/x/components/overview/x-overview-section'
import { useXRound } from '@/pages/x/contexts/x-round-context'

const COLUMNS = [
  'Concorrente',
  'Seguidores',
  'Posts/semana',
  'Mediana de interações',
  'Mediana de views',
  'Abertura que mais rende',
  'Queixa ou dúvida principal',
  'Melhor post em 12 meses',
]

export function XComparison() {
  const { round, indicators } = useXRound()
  const note = [
    indicators?.previousRoundId && 'entre parênteses, a mudança desde a rodada anterior',
    'clique na linha para abrir o concorrente',
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <XOverviewSection title="Comparação" note={note}>
      <div className="min-w-0 overflow-x-auto rounded-3 bg-card shadow-1">
        <table className="w-full border-collapse text-[13px] max-sm:block">
          <thead className="max-sm:sr-only">
            <tr>
              {COLUMNS.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="px-3 py-2 text-left align-bottom text-xs font-semibold text-ink-3"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="max-sm:block">
            {round.expectedCompetitors.map((competitor) => (
              <XComparisonRow key={competitor.name} name={competitor.name} />
            ))}
          </tbody>
        </table>
      </div>
      <XComparisonPosts />
    </XOverviewSection>
  )
}
