import { useMemo } from 'react'
import { HOT_NEWS_DOCUMENT_TITLE } from '@/layout/utils/prompts/document-titles'
import { useTitledDocument } from '@/pages/seo/hooks/use-titled-document'
import { parseHotNews } from '@/pages/seo/utils/parse-hot-news'
import type { HotNewsParseResult } from '@/pages/seo/utils/hot-news-types'

export function useHotNewsData(projectId: string) {
  const { state, actions } = useTitledDocument(projectId, HOT_NEWS_DOCUMENT_TITLE)
  const body = state.document?.body

  const result = useMemo<HotNewsParseResult | null>(() => {
    if (body === undefined) return null
    return parseHotNews(body)
  }, [body])

  return {
    state: { result, isLoading: state.isLoading, isError: state.isError },
    actions,
  }
}
