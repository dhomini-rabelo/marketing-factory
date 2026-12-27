import { QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { createQueryClient } from '@/core/query-client'
import { useInstagramAnswersData } from '@/layout/hooks/api/use-instagram-answers-data'
import { useInstagramBrandSheetData } from '@/layout/hooks/api/use-instagram-brand-sheet-data'
import { useInstagramCollectionData } from '@/layout/hooks/api/use-instagram-collection-data'
import { useInstagramCollectionsData } from '@/layout/hooks/api/use-instagram-collections-data'
import { useInstagramCreatorsData } from '@/layout/hooks/api/use-instagram-creators-data'
import { useInstagramExternalPagesData } from '@/layout/hooks/api/use-instagram-external-pages-data'
import { useInstagramLibraryData } from '@/layout/hooks/api/use-instagram-library-data'
import { useInstagramLinksData } from '@/layout/hooks/api/use-instagram-links-data'
import { useInstagramPostData } from '@/layout/hooks/api/use-instagram-post-data'
import { useInstagramSummaryData } from '@/layout/hooks/api/use-instagram-summary-data'
import {
  buildInstagramAnswers,
  buildInstagramBrandSheet,
  buildInstagramCollectedLinks,
  buildInstagramCollectionProgress,
  buildInstagramCollectionSummary,
  buildInstagramCreators,
  buildInstagramExternalPages,
  buildInstagramLibrary,
  buildInstagramPostDetail,
  buildInstagramSummaryResponse,
} from '@/pages/instagram/utils/__tests__/instagram-factory'

const collections = '/projects/p1/channels/instagram/collections'
const target = { projectId: 'p1', collectionId: 'c1' }

const cases = [
  {
    name: 'useInstagramCollectionsData',
    path: collections,
    body: { collections: [buildInstagramCollectionSummary()] },
    data: [buildInstagramCollectionSummary()],
    useData: () => useInstagramCollectionsData('p1'),
  },
  {
    name: 'useInstagramCollectionData',
    path: `${collections}/c1`,
    body: buildInstagramCollectionProgress(),
    data: buildInstagramCollectionProgress(),
    useData: (enabled: boolean) => useInstagramCollectionData({ ...target, enabled }),
  },
  {
    name: 'useInstagramLinksData',
    path: `${collections}/c1/links`,
    body: buildInstagramCollectedLinks(),
    data: buildInstagramCollectedLinks(),
    useData: (enabled: boolean) => useInstagramLinksData({ ...target, enabled }),
  },
  {
    name: 'useInstagramCreatorsData',
    path: `${collections}/c1/creators`,
    body: buildInstagramCreators(),
    data: buildInstagramCreators(),
    useData: (enabled: boolean) => useInstagramCreatorsData({ ...target, enabled }),
  },
  {
    name: 'useInstagramExternalPagesData',
    path: `${collections}/c1/external-pages`,
    body: buildInstagramExternalPages(),
    data: buildInstagramExternalPages(),
    useData: (enabled: boolean) => useInstagramExternalPagesData({ ...target, enabled }),
  },
  {
    name: 'useInstagramLibraryData',
    path: `${collections}/c1/library`,
    body: buildInstagramLibrary(),
    data: buildInstagramLibrary(),
    useData: (enabled: boolean) => useInstagramLibraryData({ ...target, enabled }),
  },
  {
    name: 'useInstagramPostData',
    path: `${collections}/c1/posts/post1`,
    body: buildInstagramPostDetail(),
    data: buildInstagramPostDetail(),
    useData: (enabled: boolean) => useInstagramPostData({ ...target, code: 'post1', enabled }),
  },
  {
    name: 'useInstagramAnswersData',
    path: `${collections}/c1/answers`,
    body: buildInstagramAnswers(),
    data: buildInstagramAnswers(),
    useData: (enabled: boolean) => useInstagramAnswersData({ ...target, enabled }),
  },
  {
    name: 'useInstagramSummaryData',
    path: `${collections}/c1/summary`,
    body: buildInstagramSummaryResponse(),
    data: buildInstagramSummaryResponse(),
    useData: (enabled: boolean) => useInstagramSummaryData({ ...target, enabled }),
  },
  {
    name: 'useInstagramBrandSheetData',
    path: `${collections}/c1/competitors/tl%3Bdv/sheet`,
    body: buildInstagramBrandSheet(),
    data: buildInstagramBrandSheet(),
    useData: (enabled: boolean) =>
      useInstagramBrandSheetData({ ...target, competitorId: 'tl;dv', enabled }),
  },
]

function renderDataHook<Result>(useData: () => Result) {
  const queryClient = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return renderHook(useData, { wrapper })
}

describe.each(cases)('$name', ({ path, body, data, useData }) => {
  it('loads the data of its route', async () => {
    mockApi({ [`GET ${path}`]: { body } })
    const { result } = renderDataHook(() => useData(true))

    expect(result.current.state.isLoading).toBe(true)
    await waitFor(() => expect(result.current.state.data).toEqual(data))

    expect(result.current.state.isLoading).toBe(false)
    expect(result.current.state.isError).toBe(false)
  })

  it('flags the failure and reads again on refetch', async () => {
    const { requestsTo } = mockApi({
      [`GET ${path}`]: { status: 500, body: { error: { code: 'INTERNAL', message: 'Falhou' } } },
    })
    const { result } = renderDataHook(() => useData(true))

    await waitFor(() => expect(result.current.state.isError).toBe(true))
    const requestCount = requestsTo('GET', path).length
    await result.current.actions.refetch()

    expect(requestsTo('GET', path).length).toBeGreaterThan(requestCount)
  })
})

describe.each(cases.slice(1))('$name while disabled', ({ useData }) => {
  it('does not request', () => {
    const { fetchMock } = mockApi({})
    renderDataHook(() => useData(false))

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
