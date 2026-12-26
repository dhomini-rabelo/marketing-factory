import { QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { useLinkedinAnalysisData } from '@/layout/hooks/api/use-linkedin-analysis-data'
import { createQueryClient } from '@/core/query-client'
import { buildAnalysis } from '@/pages/channel/linkedin/utils/__tests__/analysis-factory'

const route = 'GET /projects/p1/channels/linkedin/analysis'

function renderAnalysisHook(enabled = true) {
  const queryClient = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return renderHook(() => useLinkedinAnalysisData({ projectId: 'p1', enabled }), { wrapper })
}

describe('useLinkedinAnalysisData', () => {
  it('returns the saved analysis', async () => {
    mockApi({ [route]: { body: buildAnalysis() } })
    const { result } = renderAnalysisHook()

    await waitFor(() => expect(result.current.state.data).toBeDefined())

    expect(result.current.state.isNotSaved).toBe(false)
    expect(result.current.state.isError).toBe(false)
  })

  it('flags not saved, and not error, when the API answers LINKEDIN_ANALYSIS_NOT_FOUND', async () => {
    mockApi({ [route]: { status: 404, body: { error: { code: 'LINKEDIN_ANALYSIS_NOT_FOUND', message: 'Sem análise' } } } })
    const { result } = renderAnalysisHook()

    await waitFor(() => expect(result.current.state.isNotSaved).toBe(true))

    expect(result.current.state.isError).toBe(false)
  })

  it('flags error for any other failure', async () => {
    mockApi({ [route]: { status: 500, body: { error: { code: 'INTERNAL', message: 'Falhou' } } } })
    const { result } = renderAnalysisHook()

    await waitFor(() => expect(result.current.state.isError).toBe(true))

    expect(result.current.state.isNotSaved).toBe(false)
  })

  it('does not request while disabled', () => {
    const { fetchMock } = mockApi({})
    renderAnalysisHook(false)

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
