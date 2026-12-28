import { screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderRedditPage } from '@/pages/reddit/__tests__/utils/render-reddit-page'
import {
  buildResearchRoutes,
  CATALOG_APPENDIX,
  detailRoute,
  LIST_ROUTE,
  NOTES_APPENDIX,
  OTHER_DOCUMENT,
  RESEARCH_DOCUMENTS,
  toSummary,
} from '@/pages/reddit/__tests__/utils/research-fixture'
import { API_ROUTES } from '@/api/routes'
import { letQueriesRender } from '@/__tests__/utils/hold-second-reply'

const scrolledIds: string[] = []
const serverError = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }
const notesPath = API_ROUTES.documents.detail('p1', NOTES_APPENDIX.slug)
const catalogPath = API_ROUTES.documents.detail('p1', CATALOG_APPENDIX.slug)

async function findResearch() {
  return screen.findByRole('region', { name: 'Síntese do mercado' })
}

describe('Reddit advanced research', () => {
  beforeEach(() => {
    scrolledIds.length = 0
    Element.prototype.scrollIntoView = vi.fn(function scrollIntoView(this: Element) {
      scrolledIds.push(this.id)
    })
  })

  it('should show the loading state while the documents do not arrive', () => {
    renderRedditPage({ [LIST_ROUTE]: () => new Promise<never>(() => undefined) })

    expect(screen.getByRole('status')).toHaveTextContent('Carregando a pesquisa avançada')
  })

  it('should show the error and load the research when trying again', async () => {
    let attempts = 0
    const routes = buildResearchRoutes()
    const view = renderRedditPage({
      ...routes,
      [LIST_ROUTE]: () => {
        attempts += 1
        return attempts === 1 ? serverError : { body: { documents: RESEARCH_DOCUMENTS.map(toSummary) } }
      },
    })

    await view.user.click(await screen.findByRole('button', { name: 'Tentar de novo' }))

    expect(await findResearch()).toBeInTheDocument()
  })

  it('should show the error when one part fails to load', async () => {
    renderRedditPage({ ...buildResearchRoutes(), [detailRoute('reddit-03-lojas')]: serverError })

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar a pesquisa avançada.')
  })

  it('should tell there is no advanced research without a link to the initial one', async () => {
    renderRedditPage(buildResearchRoutes([OTHER_DOCUMENT]))

    expect(await screen.findByText('Nenhuma pesquisa avançada do Reddit gravada ainda.')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Ver a pesquisa inicial' })).not.toBeInTheDocument()
  })

  it('should draw synthesis, parts, coverage and appendices in order with totals', async () => {
    renderRedditPage(buildResearchRoutes())

    await findResearch()
    await screen.findByRole('region', { name: 'Status da pesquisa e próximo passo' })
    const names = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)
    expect(names).toEqual([
      'Status da pesquisa e próximo passo',
      'Mercado de hortas em vaso',
      'Síntese do mercado',
      'parte 01 Dúvidas de quem planta',
      'parte 03 Lojas de sementes',
      'Cobertura',
      'Apêndices',
    ])
    expect(screen.getByText('2 partes')).toBeInTheDocument()
    expect(screen.getByText('2 perguntas sem resposta')).toBeInTheDocument()
    const bar = within(screen.getByRole('navigation', { name: 'Capítulos da pesquisa' }))
    expect(bar.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Síntese',
      'Público',
      'Concorrentes',
      'Cobertura',
      'Apêndices',
    ])
    expect(screen.getByRole('link', { name: 'O que não dá para saber nesta parte: 2 perguntas' })).toHaveAttribute(
      'href',
      '#aberto-p01',
    )
  })

  it('should fetch the appendix body only when it is opened', async () => {
    const view = renderRedditPage(buildResearchRoutes())
    await findResearch()
    const toggle = screen.getByRole('button', { name: 'Notas de campo' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(view.requestsTo('GET', notesPath)).toHaveLength(0)

    await view.user.click(toggle)

    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(view.requestsTo('GET', notesPath)).toHaveLength(1)
    expect(view.requestsTo('GET', catalogPath)).toHaveLength(0)
    expect(screen.queryByText(/<!--/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'externa' })).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.queryByRole('link', { name: 'endereço recusado' })).not.toBeInTheDocument()

    await view.user.click(toggle)

    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('should open the appendix and scroll to it from a link', async () => {
    const view = renderRedditPage(buildResearchRoutes())
    await findResearch()

    await view.user.click(screen.getByRole('link', { name: 'as notas de campo' }))

    expect(screen.getByRole('button', { name: 'Notas de campo' })).toHaveAttribute('aria-expanded', 'true')
    expect(await screen.findByRole('table')).toBeInTheDocument()
    await waitFor(() => expect(scrolledIds.at(-1)).toBe(NOTES_APPENDIX.slug))

    await view.user.click(screen.getByRole('link', { name: 'o catálogo' }))

    expect(await screen.findByText('Vaso de barro.')).toBeInTheDocument()
    await waitFor(() => expect(scrolledIds.at(-1)).toBe(CATALOG_APPENDIX.slug))
  })

  it('should take the focus to the appendix opened from the text', async () => {
    const view = renderRedditPage(buildResearchRoutes())
    await findResearch()

    await view.user.click(screen.getByRole('link', { name: 'as notas de campo' }))

    await waitFor(() => expect(document.getElementById(NOTES_APPENDIX.slug)).toHaveFocus())
  })

  it('should scroll to the part a link points to', async () => {
    const view = renderRedditPage(buildResearchRoutes())
    await findResearch()

    await view.user.click(screen.getByRole('link', { name: 'a parte das dúvidas' }))

    expect(scrolledIds).toEqual(['p01'])
  })
})

describe('collected material on the Reddit page', () => {
  const countsPath = API_ROUTES.researchMaterials.counts('p1', 'reddit')
  const withMaterial = { [`GET ${countsPath}`]: { body: { counts: [{ kind: 'post', count: 2 }] } } }

  it('should close the advanced research tab with the collected material, after the chapters', async () => {
    renderRedditPage({ ...buildResearchRoutes(), ...withMaterial })

    await findResearch()
    const section = await screen.findByRole('region', { name: 'Material coletado' })
    const chapterNav = screen.getByRole('navigation', { name: 'Capítulos da pesquisa' })

    expect(chapterNav.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('should stay out of the initial research tab', async () => {
    const view = renderRedditPage(withMaterial, '/pesquisa-inicial')

    await screen.findByRole('heading', { level: 1, name: /Reddit/ })
    await letQueriesRender()

    expect(screen.queryByRole('region', { name: 'Material coletado' })).not.toBeInTheDocument()
    expect(view.requestsTo('GET', countsPath)).toHaveLength(0)
  })

  it('should show neither section nor warning for a project without material', async () => {
    const view = renderRedditPage(buildResearchRoutes())

    await findResearch()
    await waitFor(() => expect(view.requestsTo('GET', countsPath)).toHaveLength(1))
    await letQueriesRender()

    expect(screen.queryByRole('region', { name: 'Material coletado' })).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
