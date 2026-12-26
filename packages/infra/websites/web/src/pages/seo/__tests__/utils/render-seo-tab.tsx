import { CompetitorApproval } from '@/api/models/competitor'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { screen, within } from '@testing-library/react'
import { SeoPage } from '@/pages/seo/page'
import { buildSeoPageTabPath, type SeoPageTabSlug } from '@/pages/seo/utils/seo-page-tabs'

const PROJECT_ID = 'p1'

type RenderSeoTabInput = {
  tab?: SeoPageTabSlug
  routes?: MockRoutes
  search?: string
}

export function buildDefaultRoutes(): MockRoutes {
  return {
    [`GET ${API_ROUTES.seo.rounds(PROJECT_ID)}`]: { body: { rounds: [] } },
    [`GET ${API_ROUTES.competitors.list(PROJECT_ID)}`]: {
      body: { approval: CompetitorApproval.APPROVED, competitors: [] },
    },
    [`GET ${API_ROUTES.channels.detail(PROJECT_ID, 'site-pricing')}`]: {
      status: 404,
      body: { error: { code: 'ANALYSIS_NOT_FOUND', message: 'Sem análise' } },
    },
    [`GET ${API_ROUTES.searchSnapshots.list(PROJECT_ID)}`]: { body: { snapshots: [] } },
    [`GET ${API_ROUTES.documents.list(PROJECT_ID)}`]: { body: { documents: [] } },
    [`GET ${API_ROUTES.calendarPosts.list(PROJECT_ID)}`]: { body: { posts: [] } },
  }
}

export function getRegion(name: string) {
  return within(screen.getByRole('region', { name }))
}

export function renderSeoTab({ tab = 'calendario', routes = {}, search = '' }: RenderSeoTabInput = {}) {
  const api = mockApi({ ...buildDefaultRoutes(), ...routes })
  const view = renderWithProviders(<SeoPage />, {
    initialEntry: `${buildSeoPageTabPath(PROJECT_ID, tab)}${search}`,
    routePath: '/projects/:projectId/channels/seo/:tab?',
  })
  return { ...api, ...view }
}
