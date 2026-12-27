import { CollectionHeader } from '@/pages/instagram/components/collection-header/collection-header'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

export function ResearchContent() {
  const { state } = useInstagramCollectionId()

  return (
    <div data-coleta={state.collectionId} className="grid grid-cols-[minmax(0,1fr)] content-start gap-8">
      <CollectionHeader />
    </div>
  )
}
