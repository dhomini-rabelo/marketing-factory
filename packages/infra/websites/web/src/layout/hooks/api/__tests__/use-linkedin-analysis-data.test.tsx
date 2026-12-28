import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { useLinkedinAnalysisData } from '@/layout/hooks/api/use-linkedin-analysis-data'
import { createQueryClient } from '@/core/query-client'
import { buildAnalysis } from '@/pages/channel/linkedin/utils/__tests__/analysis-factory'

const route = 'GET /projects/p1/channels/linkedin/analysis'

type AnalysisState = ReturnType<typeof useLinkedinAnalysisData>['state']

const notSaved = { status: 404, body: { error: { code: 'LINKEDIN_ANALYSIS_NOT_FOUND', message: 'Sem análise' } } }
const failure = { status: 500, body: { error: { code: 'INTERNAL', message: 'Falhou' } } }

function renderAnalysisHook(enabled = true, onRender: (state: AnalysisState) => void = () => {}) {
  const queryClient = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return renderHook(
    () => {
      const analysisRequest = useLinkedinAnalysisData({ projectId: 'p1', enabled })
      onRender(analysisRequest.state)
      return analysisRequest
    },
    { wrapper },
  )
}

function holdSecondReply(reply: { status?: number; body?: unknown }) {
  let calls = 0
  let release = () => {}
  const released = new Promise<void>((resolve) => {
    release = resolve
  })
  return {
    release: () => release(),
    handler: async () => {
      calls += 1
      if (calls > 1) await released
      return reply
    },
  }
}

const letQueriesRender = () => new Promise((resolve) => setTimeout(resolve, 20))

describe('useLinkedinAnalysisData', () => {
  it('returns the saved analysis', async () => {
    mockApi({ [route]: { body: buildAnalysis() } })
    const { result } = renderAnalysisHook()

    await waitFor(() => expect(result.current.state.data).toBeDefined())

    expect(result.current.state.isNotSaved).toBe(false)
    expect(result.current.state.isError).toBe(false)
  })

  it('flags not saved, and not error, when the API answers LINKEDIN_ANALYSIS_NOT_FOUND', async () => {
    mockApi({ [route]: notSaved })
    const { result } = renderAnalysisHook()

    await waitFor(() => expect(result.current.state.isNotSaved).toBe(true))

    expect(result.current.state.isError).toBe(false)
  })

  it('flags error for any other failure', async () => {
    mockApi({ [route]: failure })
    const { result } = renderAnalysisHook()

    await waitFor(() => expect(result.current.state.isError).toBe(true))

    expect(result.current.state.isNotSaved).toBe(false)
  })

  it('stays not saved, without loading again, while it asks for the analysis once more', async () => {
    const secondReply = holdSecondReply(notSaved)
    const { requestsTo } = mockApi({ [route]: secondReply.handler })
    const states: AnalysisState[] = []
    const { result } = renderAnalysisHook(true, (state) => states.push(state))
    await waitFor(() => expect(result.current.state.isNotSaved).toBe(true))
    const answered = states.length

    await act(async () => {
      void result.current.actions.refetch()
      await letQueriesRender()
    })

    expect(requestsTo('GET', '/projects/p1/channels/linkedin/analysis')).toHaveLength(2)
    expect(result.current.state.isLoading).toBe(false)
    expect(result.current.state.isNotSaved).toBe(true)

    await act(async () => {
      secondReply.release()
      await letQueriesRender()
    })

    expect(states.slice(answered).filter((state) => state.isLoading || !state.isNotSaved)).toEqual([])
    expect(result.current.state.data).toBeUndefined()
    expect(result.current.state.isError).toBe(false)
  })

  it('turns into error when asking again for a not saved analysis fails', async () => {
    let calls = 0
    mockApi({ [route]: () => (calls++ === 0 ? notSaved : failure) })
    const { result } = renderAnalysisHook()
    await waitFor(() => expect(result.current.state.isNotSaved).toBe(true))

    await act(async () => {
      await result.current.actions.refetch()
    })

    await waitFor(() => expect(result.current.state.isError).toBe(true))
    expect(result.current.state.isNotSaved).toBe(false)
  })

  it('does not request while disabled', () => {
    const { fetchMock } = mockApi({})
    renderAnalysisHook(false)

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
