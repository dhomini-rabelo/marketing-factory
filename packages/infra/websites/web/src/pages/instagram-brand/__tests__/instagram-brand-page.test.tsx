import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { InstagramCommentKind, InstagramSheetField, type InstagramBrandSheet } from '@/api/models/instagram'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { createQueryClient } from '@/core/query-client'
import { router } from '@/core/router'
import {
  buildInstagramBrandSheet,
  buildInstagramCollectionSummary,
} from '@/pages/instagram/utils/__tests__/instagram-factory'

const PROJECT_ID = 'p1'
const LAZY_ROUTE_TIMEOUT_MS = 4000
const SHEET_PATH = `/projects/${PROJECT_ID}/channels/instagram/collections/c1/competitors`

function sheetRoute(competitorId: string) {
  return `GET ${SHEET_PATH}/${encodeURIComponent(competitorId)}/sheet`
}

function renderBrand(competitorId: string, routes: MockRoutes) {
  const api = mockApi({
    [`GET ${API_ROUTES.instagram.collections(PROJECT_ID)}`]: {
      body: { collections: [buildInstagramCollectionSummary()] },
    },
    ...routes,
  })
  const memoryRouter = createMemoryRouter(router.routes, {
    initialEntries: [
      `/projects/${PROJECT_ID}/channels/instagram/brands/${encodeURIComponent(competitorId)}?collection=c1`,
    ],
  })

  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={memoryRouter} />
    </QueryClientProvider>,
  )

  return { api, router: memoryRouter }
}

function renderSheet(sheet: InstagramBrandSheet) {
  return renderBrand(sheet.competitor.id, { [sheetRoute(sheet.competitor.id)]: { body: sheet } })
}

function findSection(name: string) {
  return screen.findByRole('region', { name }, { timeout: LAZY_ROUTE_TIMEOUT_MS })
}

describe('Instagram brand sheet page', () => {
  beforeAll(async () => {
    await import('@/pages/instagram-brand/page')
    await import('@/pages/instagram/page')
  })

  beforeEach(() => {
    vi.stubGlobal('scrollTo', vi.fn())
  })

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })

  it('should show followers, saved posts and the real count of a brand with posts', async () => {
    renderSheet(buildInstagramBrandSheet())

    const summary = await findSection('tl;dv no Instagram')
    const posts = await findSection('Posts da conta')

    expect(within(summary).getByText('155 mil')).toBeInTheDocument()
    expect(within(summary).getByText(/lido em 24\/12\/2026/)).toBeInTheDocument()
    expect(within(summary).getByRole('link', { name: '@tldv.io' })).toBeInTheDocument()
    expect(within(posts).getByText('1 post desta conta gravado')).toBeInTheDocument()
    expect(within(posts).getByText('1.000 visualizações')).toBeInTheDocument()
    expect(within(posts).getByRole('link', { name: 'abrir no Instagram' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/p/post1/',
    )
    expect(document.body).not.toHaveTextContent('38')
  })

  it('should say nothing was saved and why for a brand without posts', async () => {
    renderSheet(
      buildInstagramBrandSheet({
        accounts: [],
        followers: { value: null, readAt: null, source: null, reason: 'o perfil não foi gravado nesta coleta' },
        posts: { own: [], mentioning: [] },
      }),
    )

    const summary = await findSection('tl;dv no Instagram')
    const posts = await findSection('Posts da conta')
    const unmeasured = await findSection('O que ainda não foi medido')

    expect(within(summary).getByText(/não medido: o perfil não foi gravado nesta coleta/)).toBeInTheDocument()
    expect(within(posts).getByText('0 posts desta conta gravados')).toBeInTheDocument()
    expect(within(posts).getByText('0 posts gravados.')).toBeInTheDocument()
    expect(within(unmeasured).getByText('nenhuma conta desta marca foi gravada nesta coleta')).toBeInTheDocument()
    expect(within(unmeasured).getByText('o perfil não foi gravado nesta coleta')).toBeInTheDocument()
    const mentioning = await findSection('Outras contas que citam a tl;dv')
    const noMention = '0 posts de outras contas com esta marca anotada'
    expect(within(mentioning).getByText(noMention)).toBeInTheDocument()
    expect(within(mentioning).getByText(`${noMention}.`)).toBeInTheDocument()
    expect(within(unmeasured).getByText('Quem cita').closest('li')).toHaveTextContent(noMention)
  })

  it('should list unmeasured outside fields with the reason and show the measured ones with source', async () => {
    const outside = buildInstagramBrandSheet().outside.map((fact) =>
      fact.field === InstagramSheetField.PRICE
        ? {
            ...fact,
            statement: 'plano pago por usuário',
            figure: 'US$ 18',
            url: 'https://tldv.io/pricing',
            readAt: '2026-12-24T12:00:00.000Z',
            reason: null,
          }
        : fact,
    )
    renderSheet(buildInstagramBrandSheet({ outside }))

    const facts = await findSection('Fora do Instagram')
    const unmeasured = await findSection('O que ainda não foi medido')

    expect(within(facts).getByText('plano pago por usuário')).toBeInTheDocument()
    expect(within(facts).getByRole('link', { name: 'fonte' })).toHaveAttribute('href', 'https://tldv.io/pricing')
    expect(within(unmeasured).queryByText('Preço')).not.toBeInTheDocument()
    expect(within(unmeasured).getByText('Trustpilot').closest('li')).toHaveTextContent(
      'nenhuma página gravada traz este dado',
    )
  })

  it('should conclude about openings and comments only when there is enough material', async () => {
    renderSheet(
      buildInstagramBrandSheet({
        opening: { openingType: 'pergunta', count: 4, watched: 6 },
        comments: { read: 25, kinds: [{ kind: InstagramCommentKind.QUESTION, count: 15 }] },
      }),
    )

    const summary = await findSection('tl;dv no Instagram')

    expect(within(summary).getByText('pergunta, em 4 de 6 vídeos com tipo de abertura anotado')).toBeInTheDocument()
    expect(summary).toHaveTextContent('pergunta: 15 de 25')
  })

  it('should say two openings tied instead of asking for more videos', async () => {
    renderSheet(buildInstagramBrandSheet({ opening: { openingType: null, count: 3, watched: 7 } }))

    const summary = await findSection('tl;dv no Instagram')
    const unmeasured = await findSection('O que ainda não foi medido')

    const tie =
      'sem conclusão: empate entre as aberturas mais usadas, com 3 vídeos cada, em 7 vídeos com tipo de abertura anotado'
    expect(within(summary).getByText(tie)).toBeInTheDocument()
    expect(within(unmeasured).getByText('Abertura mais usada').closest('li')).toHaveTextContent(tie)
    expect(summary).not.toHaveTextContent('a conclusão pede 5')
  })

  it.each(['tl;dv', 'otter.ai'])('should read the sheet of the brand %s from its address', async (competitorId) => {
    const { api } = renderSheet(
      buildInstagramBrandSheet({ competitor: { id: competitorId, name: competitorId } }),
    )

    expect(await findSection(`${competitorId} no Instagram`)).toBeInTheDocument()
    expect(api.requestsTo('GET', `${SHEET_PATH}/${encodeURIComponent(competitorId)}/sheet`)).toHaveLength(1)
  })

  it('should say there is no sheet for a brand that is not a competitor of the project', async () => {
    renderBrand('marca-x', {
      [sheetRoute('marca-x')]: {
        status: 404,
        body: { error: { code: 'COMPETITOR_NOT_FOUND', message: 'Concorrente não encontrado' } },
      },
    })

    expect(
      await screen.findByText(/Não há ficha para “marca-x”/, {}, { timeout: LAZY_ROUTE_TIMEOUT_MS }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar à pesquisa' })).toBeInTheDocument()
  })

  it('should show loading, then the error with a retry that reads the sheet again', async () => {
    let attempts = 0
    let release = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    renderBrand('tl;dv', {
      [sheetRoute('tl;dv')]: async () => {
        attempts += 1
        if (attempts > 1) return { body: buildInstagramBrandSheet() }
        await gate
        return { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }
      },
    })

    expect(await screen.findByRole('status', {}, { timeout: LAZY_ROUTE_TIMEOUT_MS })).toHaveTextContent(
      'Carregando a ficha',
    )
    release()
    const failure = (await screen.findByText('Não foi possível carregar a ficha.')).closest('div')!

    await userEvent.click(within(failure).getByRole('button', { name: 'Tentar de novo' }))

    expect(await findSection('tl;dv no Instagram')).toBeInTheDocument()
  })

  it('should go back to the research at the brands question, in the same collection', async () => {
    const scrolledIds: string[] = []
    Element.prototype.scrollIntoView = function scrollIntoView() {
      scrolledIds.push(this.id)
    }
    const { router: memoryRouter } = renderSheet(buildInstagramBrandSheet())
    await findSection('tl;dv no Instagram')

    const backLink = screen.getByRole('link', { name: 'Voltar à pesquisa' })
    expect(backLink).toHaveAttribute(
      'href',
      `/projects/${PROJECT_ID}/channels/instagram/pesquisa-avancada?collection=c1#pergunta-3.1`,
    )
    await userEvent.click(backLink)

    await vi.waitFor(() => expect(scrolledIds).toContain('pergunta-3.1'), { timeout: LAZY_ROUTE_TIMEOUT_MS })
    expect(memoryRouter.state.location.search).toBe('?collection=c1')
    expect(document.activeElement).toHaveAttribute('id', 'pergunta-3.1')
  })
})
