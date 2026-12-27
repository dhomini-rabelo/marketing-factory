import { useParams, useSearchParams } from 'react-router'
import { useInstagramCollectionsData } from '@/layout/hooks/api/use-instagram-collections-data'

const COLLECTION_PARAM = 'collection'

export function useInstagramCollectionId() {
  const { projectId = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const collections = useInstagramCollectionsData(projectId).state.data ?? []
  const requestedId = searchParams.get(COLLECTION_PARAM)
  const selected =
    collections.find((collection) => collection.id === requestedId) ??
    collections.find((collection) => collection.isLatest)

  function setCollectionId(collectionId: string) {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set(COLLECTION_PARAM, collectionId)
    setSearchParams(nextParams)
  }

  return {
    state: { collectionId: selected?.id ?? '' },
    actions: { setCollectionId },
  }
}
