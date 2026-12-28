import { useQueries, type UseQueryResult } from '@tanstack/react-query'
import { useMemo } from 'react'
import type { Document } from '@/api/models/document'
import { QUERY_KEYS } from '@/api/query-keys'
import { getDocument } from '@/api/requests/document'
import { useDocumentsData } from '@/layout/hooks/api/use-documents-data'
import { buildResearchPage } from '@/pages/reddit/utils/build-research-page'
import { indexResearchDocuments } from '@/pages/reddit/utils/reddit-research-documents'

function combineDocuments(results: UseQueryResult<Document>[]) {
  return {
    documents: results.map((result) => result.data),
    isLoading: results.some((result) => result.isLoading),
    isError: results.some((result) => result.isError && result.data === undefined),
    refetch: () => results.filter((result) => result.isError).forEach((result) => void result.refetch()),
  }
}

export function useRedditResearchData(projectId: string) {
  const list = useDocumentsData(projectId)
  const summaries = list.state.data
  const index = useMemo(() => (summaries ? indexResearchDocuments(summaries) : null), [summaries])
  const slugs = index ? [index.reportSlug, ...index.partSlugs] : []
  const bodies = useQueries({
    queries: slugs.map((slug) => ({
      queryKey: QUERY_KEYS.document(projectId, slug),
      queryFn: () => getDocument(projectId, slug),
    })),
    combine: combineDocuments,
  })
  const page = useMemo(() => {
    const loaded = bodies.documents.filter((item) => item !== undefined)
    const isComplete = index !== null && loaded.length === bodies.documents.length

    return isComplete ? buildResearchPage(loaded, index) : null
  }, [index, bodies.documents])
  const isListError = list.state.isError && !summaries

  return {
    state: {
      documents: summaries,
      index,
      page,
      isLoading: list.state.isLoading || bodies.isLoading,
      isError: isListError || bodies.isError,
    },
    actions: {
      refetch: () => {
        if (isListError) void list.actions.refetch()
        bodies.refetch()
      },
    },
  }
}
