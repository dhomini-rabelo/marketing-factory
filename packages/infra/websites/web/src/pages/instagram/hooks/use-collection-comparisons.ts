import { useParams } from 'react-router'
import { useInstagramComparisonsData } from '@/layout/hooks/api/use-instagram-comparisons-data'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

export function useCollectionComparisons() {
  const { projectId = '' } = useParams()
  const { collectionId } = useInstagramCollectionId().state

  return useInstagramComparisonsData({ projectId, collectionId, enabled: collectionId !== '' })
}
