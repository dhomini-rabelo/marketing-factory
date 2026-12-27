import { Link, useParams } from 'react-router'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'

export function QuestionBrandLinks() {
  const { projectId = '' } = useParams()
  const competitors = useCompetitorsData(projectId).state.data?.competitors ?? []

  if (competitors.length === 0) return null

  return (
    <nav aria-label="Fichas das marcas" className="flex w-full flex-wrap items-baseline gap-2">
      <span className="text-[11.5px] font-bold text-ink-3">Fichas das marcas:</span>
      {competitors.map((competitor) => (
        <Link
          key={competitor.id}
          to={`/projects/${projectId}/channels/instagram/brands/${encodeURIComponent(competitor.id)}`}
          className="text-[12.5px] font-semibold text-brand underline"
        >
          {competitor.name}
        </Link>
      ))}
    </nav>
  )
}
