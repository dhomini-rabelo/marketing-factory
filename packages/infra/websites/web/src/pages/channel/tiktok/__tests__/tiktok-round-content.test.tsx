import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { makeTiktokRoundDetails } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { RoundContent } from '@/pages/channel/tiktok/components/round/round-content'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

vi.mock('@/pages/channel/tiktok/components/round/tiktok-round-view', () => ({
  TiktokRoundView: function CompetitorsErrorProbe() {
    return <p>{useTiktokRound().hasCompetitorsError ? 'competitors failed' : 'competitors loaded'}</p>
  },
}))

const round = makeTiktokRoundDetails()

function renderRound(competitorsRoute: MockRoutes[string]) {
  mockApi({
    [`GET ${API_ROUTES.competitors.list('p1')}`]: competitorsRoute,
    [`GET ${API_ROUTES.tiktok.round('p1', round.id)}`]: { body: round },
  })

  return renderWithProviders(<RoundContent rounds={[round]} />, {
    initialEntry: '/projects/p1',
    routePath: '/projects/:projectId',
  })
}

describe('RoundContent', () => {
  it('tells the chapters when the competitors could not be read', async () => {
    renderRound({ status: 500, body: {} })

    expect(await screen.findByText('competitors failed')).toBeInTheDocument()
  })

  it('tells nothing is wrong when the competitors were read', async () => {
    renderRound({ body: { competitors: [] } })

    expect(await screen.findByText('competitors loaded')).toBeInTheDocument()
  })
})
