import { QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { API_ROUTES } from '@/api/routes'
import { mockApi } from '@/__tests__/utils/mock-api'
import { createQueryClient } from '@/core/query-client'
import { usePostContentsData } from '@/pages/seo/hooks/use-post-contents-data'
import { buildPostKey } from '@/pages/seo/utils/build-post-key'

const PROJECT_ID = 'p1'
const route = `GET ${API_ROUTES.calendarPosts.list(PROJECT_ID)}`
const SAVED_POST = {
  date: '2026-12-03',
  title: 'Como medir SEO em 2026',
  content: '# Texto',
  updatedAt: '2026-12-03T10:00:00.000Z',
  images: [{ slot: 1, mime: 'image/png', size: 2048 }],
}

function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={createQueryClient()}>{children}</QueryClientProvider>
}

describe('usePostContentsData', () => {
  it('returns the saved texts in a map by date and title once the API answers', async () => {
    mockApi({ [route]: { body: { posts: [SAVED_POST] } } })

    const { result } = renderHook(() => usePostContentsData({ projectId: PROJECT_ID, enabled: true }), { wrapper })

    expect(result.current.state.contentsByPost).toBeNull()
    await waitFor(() => expect(result.current.state.contentsByPost).not.toBeNull())
    expect(result.current.state.contentsByPost?.get(buildPostKey(SAVED_POST.date, SAVED_POST.title))).toEqual(SAVED_POST)
    expect(result.current.state.contentsByPost?.has(buildPostKey('2026-12-10', SAVED_POST.title))).toBe(false)
  })

  it('does not call the API while it is disabled', async () => {
    const { requestsTo } = mockApi({ [route]: { body: { posts: [] } } })

    const { result } = renderHook(() => usePostContentsData({ projectId: PROJECT_ID, enabled: false }), { wrapper })

    expect(result.current.state.contentsByPost).toBeNull()
    expect(requestsTo('GET', API_ROUTES.calendarPosts.list(PROJECT_ID))).toHaveLength(0)
  })

  it('reports an error when the API fails', async () => {
    mockApi({ [route]: { status: 500, body: { error: { code: 'INTERNAL', message: 'Falhou' } } } })

    const { result } = renderHook(() => usePostContentsData({ projectId: PROJECT_ID, enabled: true }), { wrapper })

    await waitFor(() => expect(result.current.state.isError).toBe(true))
    expect(result.current.state.contentsByPost).toBeNull()
  })
})
