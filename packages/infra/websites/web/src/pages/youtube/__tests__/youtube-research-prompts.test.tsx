import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CompetitorApproval, CompetitorRole, type Competitor, type CompetitorsList } from '@/api/models/competitor'
import type { YoutubeCollection } from '@/api/models/youtube-collection'
import type { YoutubeResearch } from '@/api/models/youtube-research'
import { API_ROUTES } from '@/api/routes'
import type { MockRoutes } from '@/__tests__/utils/mock-api'
import { STUDY_RESEARCH } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { ADVANCED_PATH, renderYoutubePage } from '@/pages/youtube/__tests__/utils/render-youtube-page'

const COLLECTION_STEP = '1 · Coletar'
const ANALYSIS_STEP = '2 · Analisar'
const COPY_COLLECTION = 'Copiar prompt da coleta'
const COPY_ANALYSIS = 'Copiar prompt da análise'
const TERMS_WARNING = /contraria os termos de uso do YouTube/

const [researched] = STUDY_RESEARCH.competitors

function buildCompetitor(name: string): Competitor {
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
    incorrect: false,
    qualifiedAt: '2026-12-01T12:00:00.000Z',
  }
}

function buildList(...names: string[]): CompetitorsList {
  return { approval: CompetitorApproval.APPROVED, competitors: names.map(buildCompetitor) }
}

function buildCollection(changes: Partial<YoutubeCollection> = {}): YoutubeCollection {
  return {
    collectedAt: STUDY_RESEARCH.collectedAt,
    status: 'complete',
    stopReason: null,
    folder: 'docs/pesquisa-youtube/coletas/p1/2026-12-20',
    competitors: [{ name: researched.name, channelUrl: null, videos: 12 }],
    counts: { searches: 7, videos: 40, transcripts: 18, channels: 5, commentedVideos: 6 },
    ...changes,
  }
}

type Scenario = {
  research?: YoutubeResearch | null
  collection?: YoutubeCollection | null
  list?: CompetitorsList
  overrides?: MockRoutes
}

function notFound(code: string) {
  return { status: 404, body: { error: { code, message: 'x' } } }
}

function renderTab(scenario: Scenario = {}) {
  const { research = null, collection = null, list = buildList(researched.name), overrides = {} } = scenario

  return renderYoutubePage(ADVANCED_PATH, {
    [`GET ${API_ROUTES.competitors.list('p1')}`]: { body: list },
    [`GET ${API_ROUTES.youtube.research('p1')}`]: research
      ? { body: research }
      : notFound('YOUTUBE_RESEARCH_NOT_FOUND'),
    [`GET ${API_ROUTES.youtube.collection('p1')}`]: collection
      ? { body: collection }
      : notFound('YOUTUBE_COLLECTION_NOT_FOUND'),
    ...overrides,
  })
}

async function findSteps() {
  const collectionStep = await screen.findByRole('group', { name: COLLECTION_STEP })
  const analysisStep = screen.getByRole('group', { name: ANALYSIS_STEP })

  return { collectionStep, analysisStep }
}

function findPanel() {
  return screen.findByRole('region', { name: 'Status da pesquisa e próximo passo' })
}

function isBefore(first: Node, second: Node) {
  return Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)
}

describe('YouTube research prompts', () => {
  it('says why and leads to Concorrentes while the list is not approved', async () => {
    renderTab({ list: { ...buildList(researched.name), approval: CompetitorApproval.PENDING } })

    expect(await screen.findByRole('link', { name: 'Ir para Concorrentes' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Copiar prompt/ })).not.toBeInTheDocument()
  })

  it('stays locked when the approved list is empty', async () => {
    renderTab({ list: buildList() })

    expect(await screen.findByText(/não tem nenhum concorrente para pesquisar/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Copiar prompt/ })).not.toBeInTheDocument()
  })

  it('points to step 1, warns about the terms before the button and blocks step 2', async () => {
    renderTab()
    const { collectionStep, analysisStep } = await findSteps()

    const warning = within(collectionStep).getByText(TERMS_WARNING, { selector: 'p' })
    const button = within(collectionStep).getByRole('button', { name: COPY_COLLECTION })
    expect(warning.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(within(collectionStep).getByText('Próximo passo')).toBeInTheDocument()
    expect(analysisStep).toHaveAttribute('data-estado', 'blocked')
    expect(within(analysisStep).queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Prompt da coleta')).toHaveTextContent('Agenda Fácil')
  })

  it('releases the analysis prompt once the collection is recorded', async () => {
    renderTab({ collection: buildCollection() })
    const { collectionStep, analysisStep } = await findSteps()

    expect(collectionStep).toHaveAttribute('data-estado', 'done')
    expect(analysisStep).toHaveAttribute('data-estado', 'not-done')
    expect(within(analysisStep).getByText('Próximo passo')).toBeInTheDocument()
    expect(within(analysisStep).getByRole('button', { name: COPY_ANALYSIS })).toBeInTheDocument()
    expect(analysisStep).toHaveTextContent('escreve os capítulos e grava a pesquisa aqui')
  })

  it.each([
    ['partial', 'A coleta parou antes do fim: limite de buscas.'],
    ['blocked', 'O YouTube bloqueou a coleta: limite de buscas.'],
  ] as const)('marks step 1 as partial and explains a %s collection', async (status, message) => {
    renderTab({ collection: buildCollection({ status, stopReason: 'limite de buscas' }) })
    const { collectionStep, analysisStep } = await findSteps()

    expect(collectionStep).toHaveAttribute('data-estado', 'partial')
    expect(collectionStep).toHaveTextContent(message)
    expect(within(analysisStep).getByRole('button', { name: COPY_ANALYSIS })).toBeInTheDocument()
  })

  it('shows the items that failed in a complete collection without calling it partial', async () => {
    renderTab({ collection: buildCollection({ stopReason: 'falharam 2 vídeos com comentários.' }) })
    const { collectionStep } = await findSteps()

    expect(collectionStep).toHaveAttribute('data-estado', 'done')
    expect(collectionStep).toHaveTextContent('alguns itens falharam: falharam 2 vídeos com comentários.')
    expect(collectionStep).not.toHaveTextContent('parou antes do fim')
  })

  it('names the approved competitors left out of the collection', async () => {
    renderTab({ collection: buildCollection(), list: buildList(researched.name, 'Moinho Novo') })
    const { collectionStep } = await findSteps()

    expect(collectionStep).toHaveAttribute('data-estado', 'partial')
    expect(collectionStep).toHaveTextContent('Fora da coleta: Moinho Novo.')
  })

  it('asks to redo the analysis when the collection is newer than the research', async () => {
    renderTab({ research: STUDY_RESEARCH, collection: buildCollection({ collectedAt: '2099-01-01' }) })
    const { analysisStep } = await findSteps()

    expect(analysisStep).toHaveAttribute('data-estado', 'outdated')
    expect(within(analysisStep).getByText('Próximo passo')).toBeInTheDocument()
  })

  it('shows a research without a recorded collection as a normal one', async () => {
    renderTab({ research: STUDY_RESEARCH })
    const { collectionStep, analysisStep } = await findSteps()

    expect(screen.getByRole('navigation', { name: 'Capítulos da pesquisa' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(collectionStep).toHaveTextContent('não tem coleta registrada neste app')
    expect(analysisStep).not.toHaveAttribute('data-estado', 'blocked')
    expect(within(analysisStep).queryByRole('button')).not.toBeInTheDocument()
  })

  it('keeps the cards above the chapter navigation once there is a research', async () => {
    renderTab({ research: STUDY_RESEARCH, collection: buildCollection() })
    const panel = await findPanel()

    expect(isBefore(panel, screen.getByRole('navigation', { name: 'Capítulos da pesquisa' }))).toBe(true)
  })

  it('keeps the cards above the empty message while there is no research', async () => {
    renderTab()
    const panel = await findPanel()

    expect(isBefore(panel, screen.getByText('Nenhuma pesquisa avançada do YouTube gravada ainda.'))).toBe(true)
  })

  it('shows the reason of a blocked collection in the open, before the button', async () => {
    renderTab({ collection: buildCollection({ status: 'blocked', stopReason: 'limite de buscas.' }) })
    const { collectionStep } = await findSteps()

    const warning = within(collectionStep).getByText(/^Não tente de novo para contornar/)
    expect(warning).toBeVisible()
    expect(warning).toHaveTextContent('O YouTube bloqueou a coleta: limite de buscas.')
    expect(isBefore(warning, within(collectionStep).getByRole('button', { name: COPY_COLLECTION }))).toBe(true)
  })

  it('keeps the reason of a partial collection inside "Ver prompt"', async () => {
    const { user } = renderTab({ collection: buildCollection({ status: 'partial', stopReason: 'limite de buscas' }) })
    const { collectionStep } = await findSteps()
    const reason = within(collectionStep).getByText(/A coleta parou antes do fim/)
    expect(reason).not.toBeVisible()

    await user.click(within(collectionStep).getByText('Ver prompt'))

    expect(reason).toBeVisible()
  })

  it('offers no prompt while the collection cannot be read, and recovers on retry', async () => {
    let isFailing = true
    const failure = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'x' } } }
    const { user } = renderTab({
      overrides: {
        [`GET ${API_ROUTES.youtube.collection('p1')}`]: () =>
          isFailing ? failure : notFound('YOUTUBE_COLLECTION_NOT_FOUND'),
      },
    })

    const retry = await screen.findByRole('button', { name: 'Conferir de novo' })
    expect(screen.queryByRole('button', { name: /Copiar prompt/ })).not.toBeInTheDocument()
    isFailing = false
    await user.click(retry)

    expect(await screen.findByRole('group', { name: COLLECTION_STEP })).toBeInTheDocument()
  })
})
