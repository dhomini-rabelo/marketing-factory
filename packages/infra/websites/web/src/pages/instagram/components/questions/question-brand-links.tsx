import { Link, useParams } from 'react-router'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

export function QuestionBrandLinks() {
  const { projectId = '' } = useParams()
  const competitors = useCompetitorsData(projectId).state.data?.competitors ?? []
  const { collectionId } = useInstagramCollectionId().state
  const search = collectionId ? `?collection=${collectionId}` : ''

  if (competitors.length === 0) return null

  return (
    <nav aria-label="Fichas das marcas" className="flex w-full flex-wrap items-baseline gap-2">
      <span className="text-[11.5px] font-bold text-ink-3">Fichas das marcas:</span>
      {competitors.map((competitor) => (
        <Link
          key={competitor.id}
          to={{
            pathname: `/projects/${projectId}/channels/instagram/brands/${encodeURIComponent(competitor.id)}`,
            search,
          }}
          className="text-[12.5px] font-semibold text-brand underline"
        >
          {competitor.name}
        </Link>
      ))}
    </nav>
  )
}
