import { useParams } from 'react-router'
import { ApiError } from '@/api/client'
import { useInstagramBrandSheetData } from '@/layout/hooks/api/use-instagram-brand-sheet-data'
import { useInstagramCollectionsData } from '@/layout/hooks/api/use-instagram-collections-data'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'

const NOT_FOUND_STATUS = 404

export function useBrandSheet() {
  const { projectId = '', competitorId = '' } = useParams()
  const collections = useInstagramCollectionsData(projectId)
  const { collectionId } = useInstagramCollectionId().state
  const sheet = useInstagramBrandSheetData({
    projectId,
    collectionId,
    competitorId,
    enabled: collectionId !== '',
  })
  const { error } = sheet.state

  return {
    state: {
      competitorId,
      sheet: sheet.state.data,
      isLoading: collections.state.isLoading || sheet.state.isLoading,
      isNotFound: error instanceof ApiError && error.status === NOT_FOUND_STATUS,
      isError: (collections.state.isError && !collections.state.data) || sheet.state.isError,
      hasNoCollection: collections.state.data?.length === 0,
    },
    actions: {
      retry: () => (collectionId === '' ? collections.actions.refetch() : sheet.actions.refetch()),
    },
  }
}
