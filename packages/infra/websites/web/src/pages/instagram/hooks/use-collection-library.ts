import { useParams } from 'react-router'
import { useInstagramLibraryData } from '@/layout/hooks/api/use-instagram-library-data'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

export function useCollectionLibrary() {
  const { projectId = '' } = useParams()
  const { collectionId } = useInstagramCollectionId().state
  const query = useInstagramLibraryData({ projectId, collectionId, enabled: collectionId !== '' })

  return { ...query, state: { ...query.state, collectionId } }
}
