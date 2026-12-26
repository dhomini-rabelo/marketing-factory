import { QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { TiktokRoundStatus, type TiktokRoundSummary } from '@/api/models/tiktok'
import { createQueryClient } from '@/core/query-client'
import { useTiktokRoundsData } from '@/layout/hooks/api/use-tiktok-rounds-data'

const route = 'GET /projects/p1/channels/tiktok/rounds'

const ROUND: TiktokRoundSummary = {
  id: 'r1',
  collectedAt: '2026-12-20',
  createdAt: '2026-12-20T12:00:00.000Z',
  savedAt: '2026-12-21T12:00:00.000Z',
  status: TiktokRoundStatus.PARTIAL,
  done: 12,
  total: 33,
}

function renderRoundsHook() {
  const queryClient = createQueryClient()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return renderHook(() => useTiktokRoundsData('p1'), { wrapper })
}

describe('useTiktokRoundsData', () => {
  it('returns the saved rounds of the project', async () => {
    mockApi({ [route]: { body: { rounds: [ROUND] } } })
    const { result } = renderRoundsHook()

    await waitFor(() => expect(result.current.state.data).toEqual([ROUND]))

    expect(result.current.state.isError).toBe(false)
  })

  it('flags an error when the list cannot be read', async () => {
    mockApi({ [route]: { status: 500, body: { error: { code: 'INTERNAL', message: 'Falhou' } } } })
    const { result } = renderRoundsHook()

    await waitFor(() => expect(result.current.state.isError).toBe(true))

    expect(result.current.state.data).toBeUndefined()
  })
})
