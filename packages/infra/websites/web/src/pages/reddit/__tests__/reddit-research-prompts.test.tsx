import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CompetitorApproval } from '@/api/models/competitor'
import type { Document } from '@/api/models/document'
import { API_ROUTES } from '@/api/routes'
import { renderRedditPage } from '@/pages/reddit/__tests__/utils/render-reddit-page'
import {
  APPROVED_COMPETITORS,
  buildResearchRoutes,
  COMPETITOR_NAME,
  LIST_ROUTE,
  NOTES_APPENDIX,
  PROJECT_ID,
  PROJECT_NAME,
  RESEARCH_DOCUMENTS,
} from '@/pages/reddit/__tests__/utils/research-fixture'

const COLLECTION_STEP = '1 · Coletar'
const ANALYSIS_STEP = '2 · Analisar'
const COPY_COLLECTION = 'Copiar prompt da coleta'
const COPY_ANALYSIS = 'Copiar prompt da análise'
const ACCESS_WARNING = /O Reddit pede que programas não leiam o site/
const UNRECORDED_COLLECTION = 'A pesquisa gravada não tem coleta registrada neste app.'
const OUTDATED_REASON = 'Há uma coleta mais nova que a pesquisa. Rode o passo 2 de novo.'
const COMPETITORS_ROUTE = `GET ${API_ROUTES.competitors.list(PROJECT_ID)}`
const serverError = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }

function buildCollection(changes: Partial<Document> = {}): Document {
  return {
    ...NOTES_APPENDIX,
    slug: 'reddit-apendice-coleta',
    title: 'Reddit apendice-coleta',
    description: 'Coleta parcial do Reddit: 12 conversas',
    ...changes,
  }
}

function findPanel() {
  return screen.findByRole('region', { name: 'Status da pesquisa e próximo passo' })
}

function queryPanel() {
  return screen.queryByRole('region', { name: 'Status da pesquisa e próximo passo' })
}

async function findSteps() {
  const collectionStep = await screen.findByRole('group', { name: COLLECTION_STEP })
  const analysisStep = screen.getByRole('group', { name: ANALYSIS_STEP })

  return { collectionStep, analysisStep }
}

function isBefore(first: Node, second: Node) {
  return Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)
}

describe('Reddit research prompts', () => {
  it.each([
    ['is not approved', { ...APPROVED_COMPETITORS, approval: CompetitorApproval.PENDING }],
    ['is approved and empty', { ...APPROVED_COMPETITORS, competitors: [] }],
  ])('should lead to Concorrentes and offer no prompt while the list %s', async (_situation, list) => {
    renderRedditPage({ ...buildResearchRoutes(), [COMPETITORS_ROUTE]: { body: list } })

    expect(await screen.findByRole('link', { name: 'Ir para Concorrentes' })).toHaveAttribute(
      'href',
      '/projects/p1/competitors',
    )
    expect(screen.queryByRole('button', { name: /Copiar prompt/ })).not.toBeInTheDocument()
  })

  it('should keep the research on screen and check the competitors again after a failure', async () => {
    let attempts = 0
    const view = renderRedditPage({
      ...buildResearchRoutes(),
      [COMPETITORS_ROUTE]: () => {
        attempts += 1
        return attempts === 1 ? serverError : { body: APPROVED_COMPETITORS }
      },
    })

    const retry = await screen.findByRole('button', { name: 'Conferir de novo' })
    expect(screen.getByRole('region', { name: 'Síntese do mercado' })).toBeInTheDocument()
    await view.user.click(retry)

    expect(await screen.findByRole('group', { name: COLLECTION_STEP })).toBeInTheDocument()
  })

  it('should point to step 1, warn before the button and block step 2 without documents', async () => {
    renderRedditPage(buildResearchRoutes([]))
    const { collectionStep, analysisStep } = await findSteps()

    const warning = within(collectionStep).getByText(ACCESS_WARNING, { selector: 'p' })
    const button = within(collectionStep).getByRole('button', { name: COPY_COLLECTION })
    expect(isBefore(warning, button)).toBe(true)
    expect(collectionStep).toHaveAttribute('data-estado', 'not-done')
    expect(within(collectionStep).getByText('Próximo passo')).toBeInTheDocument()
    expect(within(collectionStep).queryByText(UNRECORDED_COLLECTION)).not.toBeInTheDocument()
    expect(analysisStep).toHaveAttribute('data-estado', 'blocked')
    expect(analysisStep).toHaveTextContent('Registre a coleta no passo 1 para liberar a análise.')
    expect(within(analysisStep).queryByRole('button')).not.toBeInTheDocument()
    const emptyText = screen.getByText(/pesquisa avançada do Reddit/i, { selector: 'p' })
    expect(isBefore(await findPanel(), emptyText)).toBe(true)
  })

  it('should show a partial collection and release the analysis prompt', async () => {
    const collection = buildCollection()
    renderRedditPage(buildResearchRoutes([collection]))
    const { collectionStep, analysisStep } = await findSteps()

    expect(collectionStep).toHaveAttribute('data-estado', 'partial')
    expect(within(collectionStep).getByText(collection.description)).toBeInTheDocument()
    expect(analysisStep).toHaveAttribute('data-estado', 'not-done')
    expect(within(analysisStep).getByText('Próximo passo')).toBeInTheDocument()
    expect(within(analysisStep).getByRole('button', { name: COPY_ANALYSIS })).toBeInTheDocument()
    const collectionPrompt = within(collectionStep).getByLabelText('Prompt da coleta')
    const analysisPrompt = within(analysisStep).getByLabelText('Prompt da análise')
    expect(collectionPrompt).toHaveTextContent('Você vai preparar e fazer a coleta do Reddit')
    expect(analysisPrompt).toHaveTextContent('Você vai analisar o que já foi coletado do Reddit')
  })

  it('should ask for a new analysis when the collection is newer than the research', async () => {
    const collection = buildCollection({ updatedAt: '2026-03-02T12:00:00.000Z' })
    renderRedditPage(buildResearchRoutes([...RESEARCH_DOCUMENTS, collection]))
    const { analysisStep } = await findSteps()

    expect(analysisStep).toHaveAttribute('data-estado', 'outdated')
    expect(within(analysisStep).getByText(OUTDATED_REASON)).toBeInTheDocument()
    expect(within(analysisStep).getByText('Próximo passo')).toBeInTheDocument()
  })

  it('should say in sight that the saved research has no recorded collection', async () => {
    renderRedditPage(buildResearchRoutes())
    const { collectionStep, analysisStep } = await findSteps()

    expect(collectionStep).toHaveAttribute('data-estado', 'done')
    expect(analysisStep).toHaveAttribute('data-estado', 'done')
    expect(within(collectionStep).getByRole('group')).not.toHaveAttribute('open')
    expect(within(collectionStep).getByText(UNRECORDED_COLLECTION)).toBeVisible()
    expect(analysisStep).toHaveTextContent('Para refazer a análise, registre antes uma coleta no passo 1.')
    expect(within(analysisStep).queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByText('Próximo passo')).not.toBeInTheDocument()
  })

  it('should put the cards above the research and fill the prompt with the project', async () => {
    renderRedditPage(buildResearchRoutes())
    const panel = await findPanel()

    const bar = await screen.findByRole('navigation', { name: 'Capítulos da pesquisa' })
    expect(isBefore(panel, bar)).toBe(true)
    const prompt = within(panel).getByLabelText('Prompt da coleta')
    expect(prompt).toHaveTextContent(PROJECT_NAME)
    expect(prompt).toHaveTextContent(COMPETITOR_NAME)
  })

  it('should not show the cards while the documents do not arrive', () => {
    renderRedditPage({ ...buildResearchRoutes(), [LIST_ROUTE]: () => new Promise<never>(() => undefined) })

    expect(screen.getByRole('status')).toHaveTextContent('Carregando a pesquisa avançada')
    expect(queryPanel()).not.toBeInTheDocument()
  })

  it('should not show the cards when the documents fail to load', async () => {
    renderRedditPage({ ...buildResearchRoutes(), [LIST_ROUTE]: serverError })

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar a pesquisa avançada.')
    expect(queryPanel()).not.toBeInTheDocument()
  })
})
