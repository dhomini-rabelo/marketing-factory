import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Channel, type ChannelSummary, type SeoScore } from '@/api/models/channel-analysis'
import { CompetitorApproval, type CompetitorsList } from '@/api/models/competitor'
import { ProjectPhase, ProjectPlatform, type Project } from '@/api/models/project'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { Sidebar } from '@/layout/components/sidebar/sidebar'

const PROJECT_ID = 'p1'
const SEO_PATH = `/projects/${PROJECT_ID}/channels/seo`

const project: Project = {
  id: PROJECT_ID,
  name: 'Zeta',
  platform: ProjectPlatform.WEB,
  phase: ProjectPhase.NO_CUSTOMERS,
  description: 'Descrição',
  createdAt: '2026-03-01T12:00:00.000Z',
  updatedAt: '2026-03-01T12:00:00.000Z',
}

const approvedList: CompetitorsList = { approval: CompetitorApproval.APPROVED, competitors: [] }
const pendingList: CompetitorsList = { approval: CompetitorApproval.PENDING, competitors: [] }

const channel: ChannelSummary = {
  channel: Channel.LINKEDIN,
  partial: false,
  collected: true,
  score: 8,
  collectedAt: '2026-03-03T12:00:00.000Z',
}

const seoScore: SeoScore = { score: 9, collectedAt: '2026-11-19T12:03:35.000Z' }

const serverError = { status: 500, body: { error: { code: 'internal', message: 'Falhou' } } }

function buildRoutes(
  list: CompetitorsList,
  channelsReply: MockRoutes[string],
  seoScoreReply: MockRoutes[string] = { body: { seoScore: null } },
): MockRoutes {
  return {
    [`GET ${API_ROUTES.seo.score(PROJECT_ID)}`]: seoScoreReply,
    [`GET ${API_ROUTES.projects.list}`]: { body: { projects: [project] } },
    [`GET ${API_ROUTES.competitors.list(PROJECT_ID)}`]: { body: list },
    [`GET ${API_ROUTES.channels.list(PROJECT_ID)}`]: channelsReply,
  }
}

function renderSidebar(routes: MockRoutes) {
  const api = mockApi(routes)
  const view = renderWithProviders(<Sidebar />, {
    initialEntry: `/projects/${PROJECT_ID}`,
    routePath: '/projects/:projectId/*',
  })
  return { ...view, ...api }
}

describe('Sidebar SEO item', () => {
  it('shows the circle with the score 9 saved for the seo channel and opens the SEO screen when clicked', async () => {
    const { user } = renderSidebar(
      buildRoutes(approvedList, { body: { channels: [channel] } }, { body: { seoScore } }),
    )

    const item = await screen.findByRole('link', { name: /SEO/ })
    expect(await within(item).findByText('9')).toBeInTheDocument()
    expect(item).toHaveAttribute('href', SEO_PATH)
    expect(item).not.toHaveAttribute('aria-current')

    await user.click(item)

    expect(screen.getByRole('link', { name: /SEO/ })).toHaveAttribute('aria-current', 'page')
  })

  it('shows only the text, with no circle and no error, when the project has no seo score', async () => {
    const { requestsTo } = renderSidebar(buildRoutes(approvedList, { body: { channels: [channel] } }))

    const item = await screen.findByRole('link', { name: 'SEO' })
    await waitFor(() => expect(requestsTo('GET', API_ROUTES.seo.score(PROJECT_ID))).toHaveLength(1))

    expect(item).toHaveAttribute('href', SEO_PATH)
    expect(within(item).queryByText(/^[\d–]+$/)).not.toBeInTheDocument()
    expect(item.textContent).toBe('SEO')
    expect(screen.queryByText(/Falhou|erro/i)).not.toBeInTheDocument()
  })

  it('shows only the text when the seo score fails to load', async () => {
    const { requestsTo } = renderSidebar(
      buildRoutes(approvedList, { body: { channels: [channel] } }, serverError),
    )

    const item = await screen.findByRole('link', { name: 'SEO' })
    await waitFor(() => expect(requestsTo('GET', API_ROUTES.seo.score(PROJECT_ID))).toHaveLength(1))

    expect(item.textContent).toBe('SEO')
  })

  it('keeps the seo score out of the channel items', async () => {
    renderSidebar(buildRoutes(approvedList, { body: { channels: [channel] } }, { body: { seoScore } }))

    const item = await screen.findByRole('link', { name: /LinkedIn/ })

    expect(within(item).getByText('8')).toBeInTheDocument()
    expect(within(item).queryByText('9')).not.toBeInTheDocument()
  })

  it('shows the item even when the channels list is empty', async () => {
    renderSidebar(buildRoutes(approvedList, { body: { channels: [] } }))

    expect(await screen.findByRole('link', { name: 'SEO' })).toHaveAttribute('href', SEO_PATH)
  })

  it('shows the item even when the channels list fails to load', async () => {
    renderSidebar(buildRoutes(approvedList, serverError))

    expect(await screen.findByRole('link', { name: 'SEO' })).toHaveAttribute('href', SEO_PATH)
  })

  it('shows the item while the channels list is still loading', async () => {
    renderSidebar(buildRoutes(approvedList, () => new Promise<never>(() => undefined)))

    expect(await screen.findByRole('link', { name: 'SEO' })).toHaveAttribute('href', SEO_PATH)
  })

  it('does not dim the SEO item while the competitors list is pending', async () => {
    renderSidebar(buildRoutes(pendingList, { body: { channels: [channel] } }))

    const item = await screen.findByRole('link', { name: 'SEO' })
    await screen.findByText(/Libera depois que você aprovar/)

    expect(item.className).not.toContain('opacity-60')
  })
})
