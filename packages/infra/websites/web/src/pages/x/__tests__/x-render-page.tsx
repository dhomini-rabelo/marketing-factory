import { vi } from 'vitest'
import { CompetitorApproval, type CompetitorsList } from '@/api/models/competitor'
import type { XIndicators, XRound, XRoundSummary } from '@/api/models/x'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import type { ResearchPageTabSlug } from '@/layout/utils/research/research-page-tabs'
import { COMPETITOR_NAMES } from '@/pages/x/__tests__/x-util-fixtures'
import { XPage } from '@/pages/x/page'

export const PROJECT_ID = 'p1'

export const roundsRoute = `GET ${API_ROUTES.xResearch.rounds(PROJECT_ID)}`
export const competitorsRoute = `GET ${API_ROUTES.competitors.list(PROJECT_ID)}`
export const channelRoute = `GET ${API_ROUTES.channels.detail(PROJECT_ID, 'x')}`

export function buildCompetitorsList(
  approval: CompetitorApproval = CompetitorApproval.APPROVED,
): CompetitorsList {
  const competitors = COMPETITOR_NAMES.map((name) => ({ id: name, name }))
  return { approval, competitors } as CompetitorsList
}

export function buildIndicators(overrides: Partial<XIndicators> = {}): XIndicators {
  return { roundId: 'round-1', previousRoundId: null, indicators: [], posts: [], mentions: [], ...overrides }
}

export function buildRoundRoutes(round: XRound, indicators = buildIndicators()): MockRoutes {
  return {
    [`GET ${API_ROUTES.xResearch.round(PROJECT_ID, round.id)}`]: { body: round },
    [`GET ${API_ROUTES.xResearch.indicators(PROJECT_ID, round.id)}`]: {
      body: { ...indicators, roundId: round.id },
    },
  }
}

export function renderXRoutes(
  routes: MockRoutes,
  search = '',
  tab: ResearchPageTabSlug = 'pesquisa-avancada',
) {
  const api = mockApi({ [competitorsRoute]: { body: buildCompetitorsList() }, ...routes })
  const view = renderWithProviders(<XPage />, {
    initialEntry: `/projects/${PROJECT_ID}/channels/x/${tab}${search}`,
    routePath: '/projects/:projectId/channels/x/:tab?',
  })
  const writeText = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

  return { ...view, ...api, writeText }
}

type RenderRoundsOptions = {
  summaries?: XRoundSummary[]
  indicators?: XIndicators
  approval?: CompetitorApproval
  search?: string
}

export function renderXRounds(rounds: XRound[], options: RenderRoundsOptions = {}) {
  const { summaries = rounds, indicators, approval, search } = options
  const roundRoutes = rounds.map((round) => buildRoundRoutes(round, indicators))

  return renderXRoutes(
    Object.assign(
      {
        [roundsRoute]: { body: { collectionFormat: 2, rounds: summaries } },
        [competitorsRoute]: { body: buildCompetitorsList(approval) },
      },
      ...roundRoutes,
    ),
    search,
  )
}
