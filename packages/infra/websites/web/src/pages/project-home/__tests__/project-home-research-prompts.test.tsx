import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CompetitorApproval, CompetitorRole, type Competitor, type CompetitorsList } from '@/api/models/competitor'
import type { MarketResearch } from '@/api/models/market-research'
import { ProjectPhase, ProjectPlatform, type Project } from '@/api/models/project'
import { API_ROUTES } from '@/api/routes'
import { API_URL } from '@/core/config'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import {
  COMPETITORS_CHAPTER,
  MARKET_RESEARCH,
  SUMMARY_CHAPTER,
} from '@/pages/project-home/__tests__/utils/market-research-fixture'
import { ProjectHomePage } from '@/pages/project-home/page'
import { buildMarketResearchPrompts } from '@/pages/project-home/utils/build-market-research-prompts'
import { MARKET_RESEARCH_PROMPT_TEMPLATES } from '@/pages/project-home/utils/market-research-prompt-templates'

const PROJECT_ID = 'p1'
const RESEARCH_PATH = `/projects/${PROJECT_ID}/pesquisa-avancada`
const GROK_STEP = '1 · Pesquisar'
const SUMMARY_STEP = '2 · Resumir'
const GROK_PROMPT = 'Prompt para o Grok'
const CLAUDE_PROMPT = 'Prompt para o Claude Code'

const project: Project = {
  id: PROJECT_ID,
  name: 'Agenda Clínica',
  platform: ProjectPlatform.WEB,
  phase: ProjectPhase.NO_CUSTOMERS,
  description: 'Agendamento para clínicas em Portugal',
  createdAt: '2026-03-01T12:00:00.000Z',
  updatedAt: '2026-03-01T12:00:00.000Z',
}

function buildCompetitor(name: string, incorrect = false): Competitor {
  return {
    id: name.toLowerCase(),
    name,
    role: CompetitorRole.MAIN,
    marketFocus: 'clínicas',
    services: 'agenda',
    features: 'lembretes',
    audience: 'recepção',
    rationale: 'disputa o mesmo cliente',
    url: null,
    incorrect,
    qualifiedAt: '2026-12-01T12:00:00.000Z',
  }
}

const approved: CompetitorsList = {
  approval: CompetitorApproval.APPROVED,
  competitors: [buildCompetitor('AgendaJá'), buildCompetitor('Planilha Genérica', true)],
}

const pending: CompetitorsList = { ...approved, approval: CompetitorApproval.PENDING }

const marketOnly: MarketResearch = {
  ...MARKET_RESEARCH,
  chapters: { ...MARKET_RESEARCH.chapters, customers: null },
}

const threeChapters: MarketResearch = {
  ...MARKET_RESEARCH,
  chapters: {
    ...MARKET_RESEARCH.chapters,
    competitors: { researchedAt: '2026-12-24', savedAt: '2026-12-24T12:00:00.000Z', data: COMPETITORS_CHAPTER },
  },
}

function withSummary(savedAt: string): MarketResearch {
  return {
    ...threeChapters,
    chapters: {
      ...threeChapters.chapters,
      summary: { researchedAt: '2026-12-24', savedAt, data: SUMMARY_CHAPTER },
    },
  }
}

type Scenario = {
  research?: MarketResearch
  list?: MockRoutes[string]
}

function renderTab({ research, list = { body: approved } }: Scenario = {}) {
  const notResearched = { status: 404, body: { error: { code: 'MARKET_RESEARCH_NOT_FOUND', message: 'sem pesquisa' } } }
  const api = mockApi({
    [`GET ${API_ROUTES.projects.detail(PROJECT_ID)}`]: { body: project },
    [`GET ${API_ROUTES.competitors.list(PROJECT_ID)}`]: list,
    [`GET ${API_ROUTES.marketResearch.detail(PROJECT_ID)}`]: research ? { body: research } : notResearched,
  })
  const view = renderWithProviders(<ProjectHomePage />, {
    initialEntry: RESEARCH_PATH,
    routePath: '/projects/:projectId/*',
  })
  return { ...view, ...api }
}

async function findSteps() {
  const grok = await screen.findByRole('group', { name: GROK_STEP })
  const summary = screen.getByRole('group', { name: SUMMARY_STEP })
  return { grok, summary }
}

function findPanel() {
  return screen.getByRole('region', { name: 'Status da pesquisa e próximo passo' })
}

function isBefore(first: Node, second: Node) {
  return Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)
}

function expectNoPrompt() {
  expect(screen.queryByLabelText(GROK_PROMPT)).not.toBeInTheDocument()
  expect(screen.queryByLabelText(CLAUDE_PROMPT)).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Copiar prompt/ })).not.toBeInTheDocument()
}

describe('ProjectHomePage: market research prompts, blocked', () => {
  it('says why and leads to Concorrentes while the list is not approved', async () => {
    renderTab({ list: { body: pending } })

    expect(await screen.findByText(/Aprove a lista de concorrentes para liberar a pesquisa\./)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir para Concorrentes' })).toHaveAttribute(
      'href',
      `/projects/${PROJECT_ID}/competitors`,
    )
    expectNoPrompt()
  })

  it('stays blocked when the approved list has only competitors marked as incorrect', async () => {
    renderTab({
      list: { body: { ...approved, competitors: [buildCompetitor('Planilha Genérica', true)] } },
    })

    expect(await screen.findByText(/não tem nenhum concorrente para pesquisar/)).toBeInTheDocument()
    expectNoPrompt()
  })

  it('keeps the saved research on screen and removes only the prompts when the approval is withdrawn', async () => {
    renderTab({ research: withSummary('2026-12-25T12:00:00.000Z'), list: { body: pending } })

    expect(await screen.findByText('Ir para Concorrentes', { selector: 'a' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Resumo' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Concorrentes' })).toBeInTheDocument()
    expectNoPrompt()
  })

  it('offers no prompt while the competitors cannot be read, and recovers on retry', async () => {
    let isFailing = true
    const failure = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'falhou' } } }
    const { user } = renderTab({ list: () => (isFailing ? failure : { body: approved }) })

    expect(await screen.findByText(/Não foi possível conferir a lista de concorrentes/)).toBeInTheDocument()
    expectNoPrompt()

    isFailing = false
    await user.click(screen.getByRole('button', { name: 'Conferir de novo' }))

    expect(await screen.findByLabelText(GROK_PROMPT)).toBeInTheDocument()
  })
})

describe('ProjectHomePage: market research prompts, by state of the research', () => {
  it('points to step 1 and blocks step 2 when there is no research', async () => {
    renderTab()

    const { grok, summary } = await findSteps()
    expect(grok).toHaveAttribute('data-estado', 'not-done')
    expect(grok).toHaveTextContent('Próximo passo')
    expect(grok).toHaveTextContent('0 de 3 capítulos gravados.')
    expect(within(grok).getByLabelText(GROK_PROMPT)).toBeInTheDocument()
    expect(summary).toHaveAttribute('data-estado', 'blocked')
    expect(summary).toHaveTextContent('Falta gravar: Mercado, Clientes, Concorrentes.')
    expect(within(summary).queryByLabelText(CLAUDE_PROMPT)).not.toBeInTheDocument()
    expect(screen.getByText('Nenhuma pesquisa de mercado gravada ainda para este projeto.')).toBeInTheDocument()
  })

  it('names the missing chapters when the research is partial', async () => {
    renderTab({ research: marketOnly })

    const { grok, summary } = await findSteps()
    expect(grok).toHaveAttribute('data-estado', 'partial')
    expect(grok).toHaveTextContent('1 de 3 capítulos gravados.')
    expect(grok).toHaveTextContent('Próximo passo')
    expect(summary).toHaveAttribute('data-estado', 'blocked')
    expect(summary).toHaveTextContent('Falta gravar: Clientes, Concorrentes.')
    expect(screen.getByRole('note')).toHaveTextContent('Capítulos que faltam: Resumo, Clientes, Concorrentes.')
  })

  it('is partial when an approved competitor is left out of Concorrentes', async () => {
    const list = { ...approved, competitors: [...approved.competitors, buildCompetitor('Calendly')] }
    renderTab({ research: withSummary('2026-12-25T12:00:00.000Z'), list: { body: list } })

    const { grok, summary } = await findSteps()
    expect(grok).toHaveAttribute('data-estado', 'partial')
    expect(grok).toHaveTextContent('Próximo passo')
    expect(summary).not.toHaveTextContent('Próximo passo')
    expect(screen.getByRole('note')).toHaveTextContent('Concorrentes aprovados que faltam em Concorrentes: Calendly.')
  })

  it('points to step 2 when the three chapters are saved without Resumo', async () => {
    renderTab({ research: threeChapters })

    const { grok, summary } = await findSteps()
    expect(grok).toHaveAttribute('data-estado', 'done')
    expect(grok).not.toHaveTextContent('Próximo passo')
    expect(summary).toHaveAttribute('data-estado', 'not-done')
    expect(summary).toHaveTextContent('Próximo passo')
    expect(within(summary).getByLabelText(CLAUDE_PROMPT)).toBeInTheDocument()
  })

  it('has no next step when the research is complete', async () => {
    renderTab({ research: withSummary('2026-12-25T12:00:00.000Z') })

    const { grok, summary } = await findSteps()
    expect(grok).toHaveAttribute('data-estado', 'done')
    expect(summary).toHaveAttribute('data-estado', 'done')
    expect(screen.queryByText('Próximo passo')).not.toBeInTheDocument()
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
  })

  it('asks to redo step 2 when Resumo is outdated', async () => {
    renderTab({ research: withSummary('2026-12-22T12:00:00.000Z') })

    const { summary } = await findSteps()
    expect(summary).toHaveAttribute('data-estado', 'outdated')
    expect(summary).toHaveTextContent('Próximo passo')
    expect(summary).toHaveTextContent('A pesquisa mudou depois deste Resumo. Rode o passo 2 de novo.')
  })
})

describe('ProjectHomePage: market research prompts, place and notes', () => {
  it('puts the steps before the chapter navigation and the gaps note after it', async () => {
    renderTab({ research: marketOnly })

    await findSteps()
    const chapterNav = screen.getByRole('navigation', { name: 'Capítulos da pesquisa' })
    expect(isBefore(findPanel(), chapterNav)).toBe(true)
    expect(isBefore(chapterNav, screen.getByRole('note'))).toBe(true)
  })

  it('puts the steps before the empty message when there is no research', async () => {
    renderTab()

    await findSteps()
    const emptyMessage = screen.getByText('Nenhuma pesquisa de mercado gravada ainda para este projeto.')
    expect(isBefore(findPanel(), emptyMessage)).toBe(true)
  })

  it('keeps what step 1 saves and asks inside "Ver prompt"', async () => {
    const { user } = renderTab({ research: marketOnly })
    const { grok } = await findSteps()
    const savedCount = within(grok).getByText('1 de 3 capítulos gravados.')
    const question = within(grok).getByText(/Se o país do projeto não estiver claro/)
    expect(savedCount).not.toBeVisible()
    expect(question).not.toBeVisible()

    await user.click(within(grok).getByText('Ver prompt'))

    expect(savedCount).toBeVisible()
    expect(question).toBeVisible()
  })

  it('keeps the reason of an outdated Resumo inside "Ver prompt"', async () => {
    const { user } = renderTab({ research: withSummary('2026-12-22T12:00:00.000Z') })
    const { summary } = await findSteps()
    const reason = within(summary).getByText(/A pesquisa mudou depois deste Resumo/)
    expect(reason).not.toBeVisible()

    await user.click(within(summary).getByText('Ver prompt'))

    expect(reason).toBeVisible()
  })
})

describe('ProjectHomePage: market research prompts, copied text', () => {
  const expected = buildMarketResearchPrompts({
    templates: MARKET_RESEARCH_PROMPT_TEMPLATES,
    projectName: project.name,
    projectId: PROJECT_ID,
    approvedCompetitorNames: ['AgendaJá'],
    apiUrl: API_URL,
  })

  it.each([
    { button: 'Copiar prompt do Grok', text: expected.research },
    { button: 'Copiar prompt do Claude Code', text: expected.summary },
  ])('copies with "$button" the prompt of this project, without the incorrect competitor', async ({ button, text }) => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const { user } = renderTab({ research: threeChapters })
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

    await user.click(await screen.findByRole('button', { name: button }))

    expect(writeText).toHaveBeenCalledWith(text)
    expect(text).toContain('- AgendaJá')
    expect(text).not.toContain('Planilha Genérica')
    expect(await screen.findByRole('button', { name: 'Copiado' })).toBeInTheDocument()
  })
})
