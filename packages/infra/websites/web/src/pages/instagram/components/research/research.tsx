import { useParams } from 'react-router'
import { useInstagramCollectionsData } from '@/layout/hooks/api/use-instagram-collections-data'
import { CollectionSteps } from '@/pages/instagram/components/collection-steps/collection-steps'
import { PostSelectionProvider } from '@/pages/instagram/components/post-library/post-selection-provider'
import { ResearchContent } from '@/pages/instagram/components/research/research-content'
import { ResearchEmpty } from '@/pages/instagram/components/research/research-empty'
import { ResearchError } from '@/pages/instagram/components/research/research-error'
import { ResearchLoading } from '@/pages/instagram/components/research/research-loading'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

export function Research() {
  const { projectId = '' } = useParams()
  const { state, actions } = useInstagramCollectionsData(projectId)
  const { collectionId } = useInstagramCollectionId().state

  if (state.isLoading) return <ResearchLoading />
  if (state.isError && !state.data) return <ResearchError onRetry={() => actions.refetch()} />

  const hasCollections = (state.data ?? []).length > 0

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-5">
      <CollectionSteps />
      {hasCollections ? (
        <PostSelectionProvider collectionId={collectionId}>
          <ResearchContent />
        </PostSelectionProvider>
      ) : (
        <ResearchEmpty />
      )}
    </div>
  )
}
