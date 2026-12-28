import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeAll, describe, expect, it } from 'vitest'
import { Channel } from '@/api/models/channel-analysis'
import { API_ROUTES } from '@/api/routes'
import { mockApi } from '@/__tests__/utils/mock-api'
import { createQueryClient } from '@/core/query-client'
import { router } from '@/core/router'

const PROJECT_ID = 'p1'
const LAZY_ROUTE_TIMEOUT_MS = 4000
const MENU_CHANNELS = [Channel.LINKEDIN, Channel.TIKTOK, Channel.X_NETWORK]

function buildChannelSummary(channel: Channel) {
  return { channel, partial: false, collected: true, score: 5, collectedAt: '2026-03-03T12:00:00.000Z' }
}

function renderApp(path: string) {
  mockApi({
    [`GET ${API_ROUTES.projects.list}`]: { body: { projects: [] } },
    [`GET ${API_ROUTES.competitors.list(PROJECT_ID)}`]: { body: { approval: 'approved', competitors: [] } },
    [`GET ${API_ROUTES.channels.list(PROJECT_ID)}`]: {
      body: { channels: MENU_CHANNELS.map(buildChannelSummary) },
    },
    [`GET ${API_ROUTES.seo.score(PROJECT_ID)}`]: { body: { seoScore: null } },
    [`GET ${API_ROUTES.xResearch.rounds(PROJECT_ID)}`]: { body: { rounds: [] } },
    [`GET ${API_ROUTES.channels.detail(PROJECT_ID, Channel.X_NETWORK)}`]: {
      status: 404,
      body: { error: { code: 'ANALYSIS_NOT_FOUND', message: 'Sem coleta' } },
    },
    [`GET ${API_ROUTES.projects.detail(PROJECT_ID)}`]: { body: { id: PROJECT_ID, name: 'Bancada' } },
    [`GET ${API_ROUTES.linkedinCompetitors.list(PROJECT_ID)}`]: { body: { competitors: [] } },
    [`GET ${API_ROUTES.linkedinAnalysis.detail(PROJECT_ID)}`]: {
      status: 404,
      body: { error: { code: 'LINKEDIN_ANALYSIS_NOT_FOUND', message: 'Sem análise' } },
    },
    [`GET ${API_ROUTES.channels.detail(PROJECT_ID, Channel.LINKEDIN)}`]: {
      status: 404,
      body: { error: { code: 'ANALYSIS_NOT_FOUND', message: 'Sem coleta' } },
    },
    [`GET ${API_ROUTES.tiktok.rounds(PROJECT_ID)}`]: { body: { rounds: [] } },
    [`GET ${API_ROUTES.channels.detail(PROJECT_ID, Channel.TIKTOK)}`]: {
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

function findTabs(channelName: string) {
  return screen.findByRole('navigation', { name: `Abas do ${channelName}` }, { timeout: LAZY_ROUTE_TIMEOUT_MS })
}

function findMenuItem(path: string) {
  return waitFor(() => {
    const item = document.querySelector(`a[href="${path}"]`)
    expect(item).not.toBeNull()
    return item as HTMLAnchorElement
  })
}

describe.each([
  { channel: Channel.X_NETWORK, channelName: 'X' },
  { channel: Channel.TIKTOK, channelName: 'TikTok' },
  { channel: Channel.LINKEDIN, channelName: 'LinkedIn' },
])(
  '$channelName research tab routes',
  ({ channel, channelName }) => {
    const channelPath = `/projects/${PROJECT_ID}/channels/${channel}`

    beforeAll(async () => {
      await import('@/pages/x/page')
      await import('@/pages/channel/tiktok/tiktok-page')
      await import('@/pages/channel/linkedin/linkedin-page')
    })

    it('should redirect the address without a tab to the advanced research, keeping search and hash', async () => {
      const memoryRouter = renderApp(`${channelPath}?round=r9#trecho`)

      await findTabs(channelName)

      expect(memoryRouter.state.location).toMatchObject({
        pathname: `${channelPath}/pesquisa-avancada`,
        search: '?round=r9',
        hash: '#trecho',
      })
      expect(memoryRouter.state.historyAction).toBe('REPLACE')
    })

    it('should redirect an unknown tab to the advanced research', async () => {
      const memoryRouter = renderApp(`${channelPath}/nome-desconhecido`)

      await findTabs(channelName)

      expect(memoryRouter.state.location.pathname).toBe(`${channelPath}/pesquisa-avancada`)
    })

    it('should list the advanced and the initial research tabs in order', async () => {
      renderApp(`${channelPath}/pesquisa-avancada`)

      const links = within(await findTabs(channelName)).getAllByRole('link')

      expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
        ['Pesquisa avançada', `${channelPath}/pesquisa-avancada`],
        ['Pesquisa inicial', `${channelPath}/pesquisa-inicial`],
      ])
    })

    it('should mark the initial research tab and keep the channel marked in the menu', async () => {
      renderApp(`${channelPath}/pesquisa-inicial`)

      const tab = within(await findTabs(channelName)).getByRole('link', { name: 'Pesquisa inicial' })

      expect(tab).toHaveAttribute('aria-current', 'page')
      expect(await findMenuItem(channelPath)).toHaveAttribute('aria-current', 'page')
    })
  },
)
