import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { API_ROUTES } from '@/api/routes'
import { holdSecondReply, letQueriesRender, regainWindowFocus } from '@/__tests__/utils/hold-second-reply'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { ResearchMaterialSection } from '@/layout/components/research/research-material-section'

const COUNTS_PATH = API_ROUTES.researchMaterials.counts('p1', 'youtube')
const failure = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'x' } } }

function listPath(kind: string, offset = 0) {
  return API_ROUTES.researchMaterials.items('p1', 'youtube', kind, offset)
}

function itemPath(materialId: string) {
  return API_ROUTES.researchMaterials.item('p1', 'youtube', materialId)
}

function buildItem(overrides: Record<string, unknown> = {}) {
  return {
    id: 'm1',
    projectId: 'p1',
    research: 'youtube',
    kind: 'video',
    itemKey: 'abc123',
    title: 'Como sovar a massa',
    link: 'https://www.youtube.com/watch?v=abc123',
    collectedAt: '2026-11-20',
    ...overrides,
  }
}

function countsOf(...counts: [string, number][]) {
  return { body: { counts: counts.map(([kind, count]) => ({ kind, count })) } }
}

function listOf(items: unknown[], total = items.length) {
  return { body: { items, total } }
}

function renderSection(routes: MockRoutes) {
  const api = mockApi(routes)
  const view = renderWithProviders(<ResearchMaterialSection projectId="p1" research="youtube" />)
  return { ...view, api }
}

async function openSection(user: ReturnType<typeof renderSection>['user']) {
  await user.click(await screen.findByRole('button', { name: 'Material coletado' }))
}

function findSection() {
  return screen.getByRole('region', { name: 'Material coletado' })
}

describe('collected material section', () => {
  it('does not show up when there is no material', async () => {
    const { api, container } = renderSection({ [`GET ${COUNTS_PATH}`]: countsOf() })

    await waitFor(() => expect(api.requestsTo('GET', COUNTS_PATH)).toHaveLength(1))
    await letQueriesRender()

    expect(container).toBeEmptyDOMElement()
  })

  it('stays closed and does not ask for the list', async () => {
    const { api } = renderSection({ [`GET ${COUNTS_PATH}`]: countsOf(['video', 2]) })

    const toggle = await screen.findByRole('button', { name: 'Material coletado' })

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(api.fetchMock).toHaveBeenCalledTimes(1)
  })

  it('shows the kinds with their counts and lists the first one', async () => {
    const { user, api } = renderSection({
      [`GET ${COUNTS_PATH}`]: countsOf(['transcript', 3], ['video', 2]),
      [`GET ${listPath('video')}`]: listOf([buildItem()]),
      [`GET ${listPath('transcript')}`]: listOf([buildItem({ id: 't1', kind: 'transcript', title: 'Transcrição do forno' })]),
    })

    await openSection(user)

    const kinds = screen.getByRole('group', { name: 'Tipos de material' })
    expect(within(kinds).getAllByRole('button').map((button) => button.textContent)).toEqual(['Vídeos · 2', 'Transcrições · 3'])
    expect(within(kinds).getByRole('button', { name: 'Vídeos · 2' })).toHaveAttribute('aria-pressed', 'true')
    expect(await screen.findByText('Como sovar a massa')).toBeInTheDocument()
    expect(api.requestsTo('GET', listPath('transcript'))).toHaveLength(0)

    await user.click(within(kinds).getByRole('button', { name: 'Transcrições · 3' }))

    expect(await screen.findByText('Transcrição do forno')).toBeInTheDocument()
    expect(screen.queryByText('Como sovar a massa')).not.toBeInTheDocument()
  })

  it('links an item to its publication', async () => {
    const { user } = renderSection({
      [`GET ${COUNTS_PATH}`]: countsOf(['video', 1]),
      [`GET ${listPath('video')}`]: listOf([buildItem()]),
    })

    await openSection(user)

    expect(await screen.findByRole('link', { name: 'abrir publicação' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=abc123',
    )
  })

  it('links an address that is http without s', async () => {
    const { user } = renderSection({
      [`GET ${COUNTS_PATH}`]: countsOf(['video', 1]),
      [`GET ${listPath('video')}`]: listOf([buildItem({ link: 'http://forno.example/a' })]),
    })

    await openSection(user)

    expect(await screen.findByRole('link', { name: 'abrir publicação' })).toHaveAttribute('href', 'http://forno.example/a')
  })

  it.each(['javascript:alert(1)', 'data:text/html,forno', 'ftp://forno.example/a', 'www.forno.example/a'])(
    'shows the address %s as text, without a link, because it is not http or https',
    async (link) => {
      const { user } = renderSection({
        [`GET ${COUNTS_PATH}`]: countsOf(['video', 1]),
        [`GET ${listPath('video')}`]: listOf([buildItem({ link })]),
      })

      await openSection(user)

      expect(await screen.findByText(link)).toBeInTheDocument()
      expect(findSection().querySelector('a')).toBeNull()
    },
  )

  it('says an item without link has none in the origin and uses its key as title', async () => {
    const { user } = renderSection({
      [`GET ${COUNTS_PATH}`]: countsOf(['search', 1]),
      [`GET ${listPath('search')}`]: listOf([buildItem({ kind: 'search', itemKey: 'busca-7', title: null, link: null })]),
    })

    await openSection(user)

    expect(await screen.findByRole('button', { name: 'busca-7' })).toBeInTheDocument()
    expect(screen.getByText('sem link na origem')).toBeInTheDocument()
    expect(findSection().querySelector('a')).toBeNull()
  })

  it('loads the transcript of an opened item', async () => {
    const item = buildItem({ kind: 'transcript' })
    const { user, api } = renderSection({
      [`GET ${COUNTS_PATH}`]: countsOf(['transcript', 1]),
      [`GET ${listPath('transcript')}`]: listOf([item]),
      [`GET ${itemPath('m1')}`]: {
        body: {
          ...item,
          data: {
            language: 'pt-BR',
            origin: 'automática',
            segments: [
              { startSeconds: 5, text: 'Primeiro trecho inventado' },
              { startSeconds: 3725, text: 'Último trecho inventado' },
            ],
          },
        },
      },
    })

    await openSection(user)
    const toggle = await screen.findByRole('button', { name: 'Como sovar a massa' })
    expect(api.requestsTo('GET', itemPath('m1'))).toHaveLength(0)
    await user.click(toggle)

    expect(await screen.findByText('Primeiro trecho inventado')).toBeInTheDocument()
    expect(screen.getByText('0:05')).toBeInTheDocument()
    expect(screen.getByText('1:02:05')).toBeInTheDocument()
    expect(screen.getByText('Idioma: pt-BR · Origem: automática')).toBeInTheDocument()
  })

  it('loads the comments of an opened item', async () => {
    const item = buildItem({ kind: 'comments' })
    const { user } = renderSection({
      [`GET ${COUNTS_PATH}`]: countsOf(['comments', 1]),
      [`GET ${listPath('comments')}`]: listOf([item]),
      [`GET ${itemPath('m1')}`]: {
        body: {
          ...item,
          data: {
            comments: [
              { position: 1, text: 'Comentário inventado', likes: 12, isReply: false, isFromChannelOwner: false, publishedAt: '2026-11-02T10:00:00.000Z' },
              { position: 2, text: 'Resposta inventada', likes: null, isReply: true, isFromChannelOwner: true, publishedAt: null },
              { position: 3, text: 'Elogio inventado', likes: 1, isReply: false, isFromChannelOwner: false, publishedAt: 'há 2 semanas' },
            ],
          },
        },
      },
    })

    await openSection(user)
    await user.click(await screen.findByRole('button', { name: 'Como sovar a massa' }))

    expect(await screen.findByText('Comentário inventado')).toBeInTheDocument()
    expect(screen.getByText('#1 · 12 curtidas · 02/11/2026')).toBeInTheDocument()
    expect(screen.getByText('#2 · resposta · do autor da publicação')).toBeInTheDocument()
    expect(screen.getByText('#3 · 1 curtida · há 2 semanas')).toBeInTheDocument()
  })

  it('loads the details of an opened item', async () => {
    const item = buildItem()
    const { user } = renderSection({
      [`GET ${COUNTS_PATH}`]: countsOf(['video', 1]),
      [`GET ${listPath('video')}`]: listOf([item]),
      [`GET ${itemPath('m1')}`]: {
        body: {
          ...item,
          data: {
            details: [
              { label: 'Visualizações', value: 1500 },
              { label: 'É curto', value: false },
              { label: 'Duração', value: null },
            ],
          },
        },
      },
    })

    await openSection(user)
    await user.click(await screen.findByRole('button', { name: 'Como sovar a massa' }))

    expect(await screen.findByText('Visualizações')).toBeInTheDocument()
    expect(screen.getAllByRole('definition').map((value) => value.textContent)).toEqual(['1500', 'não', 'não informado'])
  })

  it('brings the next page with "ver mais" and drops the button at the end', async () => {
    const { user } = renderSection({
      [`GET ${COUNTS_PATH}`]: countsOf(['video', 2]),
      [`GET ${listPath('video')}`]: listOf([buildItem()], 2),
      [`GET ${listPath('video', 1)}`]: listOf([buildItem({ id: 'm2', title: 'Fermento natural' })], 2),
    })

    await openSection(user)
    await user.click(await screen.findByRole('button', { name: 'ver mais' }))

    expect(await screen.findByText('Fermento natural')).toBeInTheDocument()
    expect(screen.getByText('Como sovar a massa')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'ver mais' })).not.toBeInTheDocument()
  })

  it('keeps the loaded items when the next page fails and tries it again', async () => {
    let calls = 0
    const { user } = renderSection({
      [`GET ${COUNTS_PATH}`]: countsOf(['video', 2]),
      [`GET ${listPath('video')}`]: listOf([buildItem()], 2),
      [`GET ${listPath('video', 1)}`]: () => {
        calls += 1
        return calls === 1 ? failure : listOf([buildItem({ id: 'm2', title: 'Fermento natural' })], 2)
      },
    })

    await openSection(user)
    await user.click(await screen.findByRole('button', { name: 'ver mais' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar mais itens.')
    expect(screen.getByText('Como sovar a massa')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'ver mais' }))

    expect(await screen.findByText('Fermento natural')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('warns when the count fails and recovers on retry without blinking', async () => {
    const held = holdSecondReply(failure, countsOf(['video', 2]))
    const { user } = renderSection({ [`GET ${COUNTS_PATH}`]: held.handler })

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível conferir o material coletado.')
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    await letQueriesRender()

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tentando de novo…' })).toBeInTheDocument()

    held.release()

    expect(await screen.findByRole('button', { name: 'Material coletado' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('keeps the count warning while the window focus tries again', async () => {
    const held = holdSecondReply(failure)
    renderSection({ [`GET ${COUNTS_PATH}`]: held.handler })
    await screen.findByRole('alert')

    await regainWindowFocus()

    expect(screen.getByRole('alert')).toBeInTheDocument()
    held.release()
  })

  it('keeps the open list while the window focus reads it again', async () => {
    const heldCounts = holdSecondReply(countsOf(['video', 1]))
    const heldList = holdSecondReply(listOf([buildItem()]))
    const { user, api } = renderSection({
      [`GET ${COUNTS_PATH}`]: heldCounts.handler,
      [`GET ${listPath('video')}`]: heldList.handler,
    })
    await openSection(user)
    await screen.findByText('Como sovar a massa')

    await regainWindowFocus()

    expect(api.requestsTo('GET', listPath('video'))).toHaveLength(2)
    expect(screen.getByText('Como sovar a massa')).toBeInTheDocument()
    expect(screen.queryByText('Carregando…')).not.toBeInTheDocument()
    heldCounts.release()
    heldList.release()
  })

  it('announces that the list is loading', async () => {
    const { user } = renderSection({
      [`GET ${COUNTS_PATH}`]: countsOf(['video', 1]),
      [`GET ${listPath('video')}`]: () => new Promise<never>(() => {}),
    })

    await openSection(user)

    expect(await screen.findByRole('status')).toHaveTextContent('Carregando…')
  })

  it('announces that an opened item is loading', async () => {
    const { user } = renderSection({
      [`GET ${COUNTS_PATH}`]: countsOf(['video', 1]),
      [`GET ${listPath('video')}`]: listOf([buildItem()]),
      [`GET ${itemPath('m1')}`]: () => new Promise<never>(() => {}),
    })

    await openSection(user)
    await user.click(await screen.findByRole('button', { name: 'Como sovar a massa' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Carregando…')
  })

  it('warns when the list fails and recovers on retry without blinking', async () => {
    const held = holdSecondReply(failure, listOf([buildItem()]))
    const { user } = renderSection({
      [`GET ${COUNTS_PATH}`]: countsOf(['video', 1]),
      [`GET ${listPath('video')}`]: held.handler,
    })

    await openSection(user)
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar a lista.')
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    await letQueriesRender()

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tentando de novo…' })).toBeInTheDocument()

    held.release()

    expect(await screen.findByText('Como sovar a massa')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('warns when an item fails and recovers on retry without blinking', async () => {
    const item = buildItem()
    const held = holdSecondReply(failure, { body: { ...item, data: { details: [{ label: 'Visualizações', value: 9 }] } } })
    const { user } = renderSection({
      [`GET ${COUNTS_PATH}`]: countsOf(['video', 1]),
      [`GET ${listPath('video')}`]: listOf([item]),
      [`GET ${itemPath('m1')}`]: held.handler,
    })

    await openSection(user)
    await user.click(await screen.findByRole('button', { name: 'Como sovar a massa' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar este item.')
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    await letQueriesRender()

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tentando de novo…' })).toBeInTheDocument()

    held.release()

    expect(await screen.findByText('Visualizações')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
