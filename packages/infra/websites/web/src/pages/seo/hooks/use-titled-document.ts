import { useDocumentData } from '@/layout/hooks/api/use-document-data'
import { useDocumentsData } from '@/layout/hooks/api/use-documents-data'

export function useTitledDocument(projectId: string, title: string) {
  const documentsRequest = useDocumentsData(projectId)
  const summary = documentsRequest.state.data?.find((document) => document.title === title)
  const documentRequest = useDocumentData({ projectId, slug: summary?.slug ?? '', enabled: !!summary })

  async function refetch() {
    await documentsRequest.actions.refetch()
    if (summary) await documentRequest.actions.refetch()
  }

  return {
    state: {
      document: summary ? (documentRequest.state.data ?? null) : null,
      isLoading: documentsRequest.state.isLoading || documentRequest.state.isLoading,
      isError: documentsRequest.state.isError || documentRequest.state.isError,
    },
    actions: { refetch },
  }
}
