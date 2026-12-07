import { useMemo } from 'react'
import { useDocumentData } from '@/layout/hooks/api/use-document-data'
import { useDocumentsData } from '@/layout/hooks/api/use-documents-data'
import { POST_CALENDAR_DOCUMENT_TITLE } from '@/layout/utils/prompts/document-titles'
import { parsePostCalendar } from '@/pages/seo/utils/parse-post-calendar'
import type { PostCalendarParseResult } from '@/pages/seo/utils/post-calendar-types'

export function usePostCalendarData(projectId: string) {
  const documentsRequest = useDocumentsData(projectId)
  const summary = documentsRequest.state.data?.find((document) => document.title === POST_CALENDAR_DOCUMENT_TITLE)
  const documentRequest = useDocumentData({ projectId, slug: summary?.slug ?? '', enabled: !!summary })
  const body = documentRequest.state.data?.body

  const result = useMemo<PostCalendarParseResult | null>(() => {
    if (!summary || body === undefined) return null
    return parsePostCalendar(body)
  }, [summary, body])

  async function refetch() {
    await documentsRequest.actions.refetch()
    if (summary) await documentRequest.actions.refetch()
  }

  return {
    state: {
      result,
      isLoading: documentsRequest.state.isLoading || documentRequest.state.isLoading,
      isError: documentsRequest.state.isError || documentRequest.state.isError,
    },
    actions: { refetch },
  }
}
