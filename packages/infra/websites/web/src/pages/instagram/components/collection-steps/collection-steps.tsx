import { useParams } from 'react-router'
import { ResearchPromptPanel } from '@/layout/components/research/research-prompt-panel'
import { useInstagramCollectionData } from '@/layout/hooks/api/use-instagram-collection-data'
import { useInstagramLinksData } from '@/layout/hooks/api/use-instagram-links-data'
import { CollectionStepsBoard } from '@/pages/instagram/components/collection-steps/collection-steps-board'
import { CollectionStepsError } from '@/pages/instagram/components/collection-steps/collection-steps-error'
import { CollectionStepsLoading } from '@/pages/instagram/components/collection-steps/collection-steps-loading'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

export function CollectionSteps() {
  const { projectId = '' } = useParams()
  const { state } = useInstagramCollectionId()
  const hasCollection = state.collectionId !== ''
  const input = { projectId, collectionId: state.collectionId, enabled: hasCollection }
  const progress = useInstagramCollectionData(input)
  const links = useInstagramLinksData(input)
  const requests = [progress, links]

  function handleRetry() {
    requests
      .filter((request) => request.state.isError)
      .forEach((request) => request.actions.refetch())
  }

  if (!hasCollection) return <CollectionStepsBoard projectId={projectId} collection={null} />
  if (requests.some((request) => request.state.isLoading)) {
    return (
      <ResearchPromptPanel>
        <CollectionStepsLoading />
      </ResearchPromptPanel>
    )
  }
  if (requests.some((request) => request.state.isError && !request.state.data)) {
    return (
      <ResearchPromptPanel>
        <CollectionStepsError onRetry={handleRetry} />
      </ResearchPromptPanel>
    )
  }
  if (!progress.state.data || !links.state.data) return null

  return (
    <CollectionStepsBoard
      projectId={projectId}
      collection={{ progress: progress.state.data, links: links.state.data }}
    />
  )
}
