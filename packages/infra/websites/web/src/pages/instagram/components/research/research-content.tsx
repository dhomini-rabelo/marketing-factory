import { CollectionHeader } from '@/pages/instagram/components/collection-header/collection-header'
import { CollectionSteps } from '@/pages/instagram/components/collection-steps/collection-steps'
import { PostLibrary } from '@/pages/instagram/components/post-library/post-library'
import { Questions } from '@/pages/instagram/components/questions/questions'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

export function ResearchContent() {
  const { state } = useInstagramCollectionId()

  return (
    <div
      data-collection={state.collectionId}
      className="grid grid-cols-[minmax(0,1fr)] content-start gap-8"
    >
      <CollectionHeader />
      <CollectionSteps />
      <PostLibrary collectionId={state.collectionId} />
      <Questions />
    </div>
  )
}
