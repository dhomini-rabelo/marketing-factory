import { useMemo } from 'react'
import { POST_CALENDAR_DOCUMENT_TITLE } from '@/layout/utils/prompts/document-titles'
import { useTitledDocument } from '@/pages/seo/hooks/use-titled-document'
import { parsePostCalendar } from '@/pages/seo/utils/parse-post-calendar'
import type { PostCalendarParseResult } from '@/pages/seo/utils/post-calendar-types'

export function usePostCalendarData(projectId: string) {
  const { state, actions } = useTitledDocument(projectId, POST_CALENDAR_DOCUMENT_TITLE)
  const body = state.document?.body

  const result = useMemo<PostCalendarParseResult | null>(() => {
    if (body === undefined) return null
    return parsePostCalendar(body)
  }, [body])

  return {
    state: { result, isLoading: state.isLoading, isError: state.isError },
    actions,
  }
}
