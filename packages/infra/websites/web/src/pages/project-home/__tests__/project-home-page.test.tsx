import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CompetitorApproval, CompetitorRole, type Competitor, type CompetitorsList } from '@/api/models/competitor'
import { ProjectPhase, ProjectPlatform, type Project } from '@/api/models/project'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { ProjectHomePage } from '@/pages/project-home/page'

const PROJECT_ID = 'p1'
const PROJECT_PATH = `/projects/${PROJECT_ID}`
const COMPETITORS_PATH = `/projects/${PROJECT_ID}/competitors`

const project: Project = {
  id: PROJECT_ID,
  name: 'Insumo',
  platform: ProjectPlatform.WEB,
  phase: ProjectPhase.NO_CUSTOMERS,
  description: 'Fábrica de marketing',
  createdAt: '2026-03-01T12:00:00.000Z',
  updatedAt: '2026-03-01T12:00:00.000Z',
}

const documents = [
  {
    slug: 'visao-geral',
    title: 'Visão geral',
    description: 'O que o produto faz',
    updatedAt: '2026-03-10T12:00:00.000Z',
  },
]

const rival: Competitor = {
  id: 'c1',
  name: 'OrçaMóvel',
  role: CompetitorRole.MAIN,
  marketFocus: 'Foco de OrçaMóvel',
  services: 'Serviços de OrçaMóvel',
  features: 'Funções de OrçaMóvel',
  audience: 'Público de OrçaMóvel',
  rationale: 'Motivo de OrçaMóvel',
  url: null,
  incorrect: false,
  qualifiedAt: '2026-03-01T12:00:00.000Z',
}

const noList: CompetitorsList = { approval: CompetitorApproval.PENDING, competitors: [] }
const pendingList: CompetitorsList = { approval: CompetitorApproval.PENDING, competitors: [rival] }
const approvedList: CompetitorsList = { approval: CompetitorApproval.APPROVED, competitors: [rival] }

function buildRoutes(list: CompetitorsList = pendingList): MockRoutes {
  return {
    [`GET ${API_ROUTES.projects.detail(PROJECT_ID)}`]: { body: project },
    [`GET ${API_ROUTES.documents.list(PROJECT_ID)}`]: { body: { documents } },
    [`GET ${API_ROUTES.competitors.list(PROJECT_ID)}`]: { body: list },
  }
}

function renderPage(routes: MockRoutes, initialEntry = PROJECT_PATH) {
  const api = mockApi(routes)
  const view = renderWithProviders(<ProjectHomePage />, { initialEntry, routePath: '/projects/:projectId/*' })
  return { ...view, ...api }
}

function getTabs() {
  return within(screen.getByRole('navigation', { name: 'Abas do projeto' }))
}

describe('ProjectHomePage', () => {
  it('opens on "Dados do projeto" with the project data and its documents', async () => {
    renderPage(buildRoutes())

    const projectTab = getTabs().getByRole('link', { name: 'Dados do projeto' })
    const competitorsTab = getTabs().getByRole('link', { name: /^Concorrentes/ })

    expect(projectTab).toHaveAttribute('aria-current', 'page')
    expect(projectTab).toHaveAttribute('href', PROJECT_PATH)
    expect(competitorsTab).not.toHaveAttribute('aria-current')
    expect(competitorsTab).toHaveAttribute('href', COMPETITORS_PATH)
    expect(await screen.findByRole('heading', { name: 'Insumo', level: 1 })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: /Visão geral/ })).toBeInTheDocument()
  })

  it('opens the competitors tab on the competitors route with the list of today', async () => {
    renderPage(buildRoutes(), COMPETITORS_PATH)

    expect(getTabs().getByRole('link', { name: /^Concorrentes/ })).toHaveAttribute('aria-current', 'page')
    expect(getTabs().getByRole('link', { name: 'Dados do projeto' })).not.toHaveAttribute('aria-current')
    expect(await screen.findByRole('heading', { level: 1, name: 'Concorrentes' })).toBeInTheDocument()
    expect(await screen.findByRole('article', { name: 'OrçaMóvel' })).toBeInTheDocument()
  })

  it('switches to the competitors tab by clicking it, and the route follows', async () => {
    const { user } = renderPage(buildRoutes())
    await screen.findByRole('heading', { name: 'Insumo', level: 1 })

    await user.click(getTabs().getByRole('link', { name: /^Concorrentes/ }))

    expect(await screen.findByRole('article', { name: 'OrçaMóvel' })).toBeInTheDocument()
    expect(getTabs().getByRole('link', { name: /^Concorrentes/ })).toHaveAttribute('aria-current', 'page')
    expect(getTabs().getByRole('link', { name: 'Dados do projeto' })).not.toHaveAttribute('aria-current')
    expect(screen.queryByRole('heading', { name: 'Insumo', level: 1 })).not.toBeInTheDocument()
  })

  it('switches back to "Dados do projeto" by clicking it', async () => {
    const { user } = renderPage(buildRoutes(), COMPETITORS_PATH)
    await screen.findByRole('article', { name: 'OrçaMóvel' })

    await user.click(getTabs().getByRole('link', { name: 'Dados do projeto' }))

    expect(await screen.findByRole('heading', { name: 'Insumo', level: 1 })).toBeInTheDocument()
    expect(getTabs().getByRole('link', { name: 'Dados do projeto' })).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('article', { name: 'OrçaMóvel' })).not.toBeInTheDocument()
  })

  it.each([
    ['no competitors yet', noList, 'sem lista'],
    ['a list waiting for approval', pendingList, 'aguardando aprovação'],
    ['an approved list', approvedList, 'aprovada'],
  ])('shows the status seal inside the "Concorrentes" tab for %s', async (_description, list, seal) => {
    renderPage(buildRoutes(list))

    const competitorsTab = getTabs().getByRole('link', { name: /^Concorrentes/ })

    expect(await within(competitorsTab).findByText(seal)).toBeInTheDocument()
  })
})
