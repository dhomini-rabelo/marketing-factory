import { useParams } from 'react-router'
import { useInstagramCreatorsData } from '@/layout/hooks/api/use-instagram-creators-data'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

export function useCollectionCreators() {
  const { projectId = '' } = useParams()
  const { collectionId } = useInstagramCollectionId().state

  return useInstagramCreatorsData({ projectId, collectionId, enabled: collectionId !== '' })
}
