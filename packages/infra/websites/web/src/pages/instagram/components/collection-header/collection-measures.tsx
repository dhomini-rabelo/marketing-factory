import { useParams } from 'react-router'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { useInstagramAnswersData } from '@/layout/hooks/api/use-instagram-answers-data'
import { useInstagramCollectionData } from '@/layout/hooks/api/use-instagram-collection-data'
import { useInstagramLibraryData } from '@/layout/hooks/api/use-instagram-library-data'
import { useInstagramLinksData } from '@/layout/hooks/api/use-instagram-links-data'
import { CollectionMeasuresError } from '@/pages/instagram/components/collection-header/collection-measures-error'
import { CollectionMeasuresLoading } from '@/pages/instagram/components/collection-header/collection-measures-loading'
import { useCollectionCreators } from '@/pages/instagram/hooks/use-collection-creators'
import { useCollectionExternalPages } from '@/pages/instagram/hooks/use-collection-external-pages'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'
import { listHeaderEntries } from '@/pages/instagram/utils/list-header-entries'

export function CollectionMeasures() {
  const { projectId = '' } = useParams()
  const { state } = useInstagramCollectionId()
  const input = { projectId, collectionId: state.collectionId, enabled: state.collectionId !== '' }
  const progress = useInstagramCollectionData(input)
  const library = useInstagramLibraryData(input)
  const links = useInstagramLinksData(input)
  const competitors = useCompetitorsData(projectId)
  const answers = useInstagramAnswersData(input)
  const creators = useCollectionCreators()
  const externalPages = useCollectionExternalPages()
  const requests = [progress, library, links, competitors, answers, creators, externalPages]

  function handleRetry() {
    requests.filter((request) => request.state.isError).forEach((request) => request.actions.refetch())
  }

  if (requests.some((request) => request.state.isLoading)) return <CollectionMeasuresLoading />
  if (requests.some((request) => request.state.isError && !request.state.data)) {
    return <CollectionMeasuresError onRetry={handleRetry} />
  }
  if (!progress.state.data || !library.state.data || !links.state.data || !competitors.state.data) return null
  if (!answers.state.data || !creators.state.data || !externalPages.state.data) return null

  const entries = listHeaderEntries({
    progress: progress.state.data,
    library: library.state.data,
    links: links.state.data,
    competitors: competitors.state.data.competitors,
    answers: answers.state.data.answers,
    creators: creators.state.data.creators,
    externalPages: externalPages.state.data.pages,
  })

  return (
    <ul aria-label="Medidas da coleta" className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-2">
      {entries.map((entry) => (
        <li key={entry}>{entry}</li>
      ))}
    </ul>
  )
}
