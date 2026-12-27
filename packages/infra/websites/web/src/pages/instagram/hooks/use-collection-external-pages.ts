import { useParams } from 'react-router'
import { useInstagramExternalPagesData } from '@/layout/hooks/api/use-instagram-external-pages-data'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

export function useCollectionExternalPages() {
  const { projectId = '' } = useParams()
  const { collectionId } = useInstagramCollectionId().state

  return useInstagramExternalPagesData({ projectId, collectionId, enabled: collectionId !== '' })
}
