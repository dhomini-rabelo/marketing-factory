import { useParams } from 'react-router'
import { useInstagramLibraryData } from '@/layout/hooks/api/use-instagram-library-data'
import { useCollectionCreators } from '@/pages/instagram/hooks/use-collection-creators'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

export function useCreatorLists() {
  const { projectId = '' } = useParams()
  const { collectionId } = useInstagramCollectionId().state
  const creators = useCollectionCreators()
  const library = useInstagramLibraryData({ projectId, collectionId, enabled: collectionId !== '' })

  function refetch() {
    creators.actions.refetch()
    library.actions.refetch()
  }

  return {
    state: {
      collectionId,
      creators: creators.state.data?.creators,
      library: library.state.data,
      hasFailed:
        (creators.state.isError && !creators.state.data) ||
        (library.state.isError && !library.state.data),
    },
    actions: { refetch },
  }
}
