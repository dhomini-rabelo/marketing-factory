import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeAll, describe, expect, it } from 'vitest'
import { Channel } from '@/api/models/channel-analysis'
import { API_ROUTES } from '@/api/routes'
import { mockApi } from '@/__tests__/utils/mock-api'
import { createQueryClient } from '@/core/query-client'
import { router } from '@/core/router'

const PROJECT_ID = 'p1'
const PAGE_PATH = `/projects/${PROJECT_ID}/channels/instagram`
const LAZY_ROUTE_TIMEOUT_MS = 4000

function buildChannelSummary(channel: Channel) {
  return { channel, partial: false, collected: true, score: 5, collectedAt: '2026-03-03T12:00:00.000Z' }
}

function renderApp(path: string) {
  mockApi({
    [`GET ${API_ROUTES.projects.list}`]: { body: { projects: [] } },
    [`GET ${API_ROUTES.competitors.list(PROJECT_ID)}`]: { body: { approval: 'approved', competitors: [] } },
    [`GET ${API_ROUTES.channels.list(PROJECT_ID)}`]: {
      body: { channels: [buildChannelSummary(Channel.LINKEDIN), buildChannelSummary(Channel.INSTAGRAM)] },
    },
    [`GET ${API_ROUTES.seo.score(PROJECT_ID)}`]: { body: { seoScore: null } },
    [`GET ${API_ROUTES.instagram.collections(PROJECT_ID)}`]: { body: { collections: [] } },
    [`GET ${API_ROUTES.channels.detail(PROJECT_ID, Channel.INSTAGRAM)}`]: {
      status: 404,
      body: { error: { code: 'ANALYSIS_NOT_FOUND', message: 'Sem coleta' } },
    },
  })

  const memoryRouter = createMemoryRouter(router.routes, { initialEntries: [path] })

  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={memoryRouter} />
    </QueryClientProvider>,
  )
  return memoryRouter
}

describe('Instagram route', () => {
  beforeAll(async () => {
    await import('@/pages/instagram/page')
  })

  it.each([
    { path: PAGE_PATH, tab: 'Pesquisa avançada', isRedirected: true },
    { path: `${PAGE_PATH}/pesquisa-avancada`, tab: 'Pesquisa avançada', isRedirected: false },
    { path: `${PAGE_PATH}/pesquisa-inicial`, tab: 'Pesquisa inicial', isRedirected: false },
    { path: `${PAGE_PATH}/analise-inicial`, tab: 'Pesquisa inicial', isRedirected: true },
  ])('should open its own page at $path and keep Instagram marked in the menu', async ({ path, tab, isRedirected }) => {
    const memoryRouter = renderApp(path)

    const tabLink = await screen.findByRole('link', { name: tab }, { timeout: LAZY_ROUTE_TIMEOUT_MS })

    expect(tabLink).toHaveAttribute('aria-current', 'page')
    expect(await screen.findByRole('link', { name: /Instagram/ })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: /LinkedIn/ })).not.toHaveAttribute('aria-current')
    expect(memoryRouter.state.historyAction).toBe(isRedirected ? 'REPLACE' : 'POP')
  })
})
