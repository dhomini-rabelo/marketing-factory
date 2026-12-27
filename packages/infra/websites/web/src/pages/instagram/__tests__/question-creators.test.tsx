import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import {
  InstagramCreatorConnectionKind,
  InstagramCreatorFoundThroughKind,
  InstagramCreatorVideoExclusion,
  InstagramLanguage,
  type InstagramCreator,
  type InstagramCreatorLanguageSummary,
} from '@/api/models/instagram'
import { API_ROUTES } from '@/api/routes'
import { Questions } from '@/pages/instagram/components/questions/questions'
import {
  buildInstagramCollectionSummary,
  buildInstagramCreator,
  buildInstagramCreators,
  buildInstagramExternalPages,
  buildInstagramLibrary,
  buildInstagramPostDetail,
} from '@/pages/instagram/utils/__tests__/instagram-factory'

const collectionsRoute = `GET ${API_ROUTES.instagram.collections('p1')}`
const pagesRoute = `GET ${API_ROUTES.instagram.externalPages('p1', 'c1')}`
const creatorsRoute = `GET ${API_ROUTES.instagram.creators('p1', 'c1')}`
const libraryRoute = `GET ${API_ROUTES.instagram.library('p1', 'c1')}`
const postRoute = `GET ${API_ROUTES.instagram.post({ projectId: 'p1', collectionId: 'c1', code: 'post1' })}`

const serverError = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }

const listed = buildInstagramCreator({
  handle: 'listada',
  language: InstagramLanguage.ENGLISH,
  isInLibrary: false,
  videos: [],
  followers: null,
  connections: null,
  habitualViews: null,
  lastVideo: null,
  citedTools: [],
  profileUnavailable: true,
  foundThrough: [
    {
      kind: InstagramCreatorFoundThroughKind.EXTERNAL_LIST,
      source: 'Feedspot',
      url: 'https://example.com/list',
      foundAt: '2026-12-24T12:00:00.000Z',
    },
  ],
  notMeasured: {
    followers: 'a lista não informa',
    connections: 'a lista não diz',
    habitualViews: 'video-tab-not-read',
    lastVideo: 'video-tab-not-read',
    citedTools: 'no-library-posts',
  },
})

const german = buildInstagramCreator({ handle: 'deutsch', language: InstagramLanguage.OTHER })

function renderCreators(creators: InstagramCreator[]) {
  mockApi({
    [collectionsRoute]: { body: { collections: [buildInstagramCollectionSummary()] } },
    [pagesRoute]: { body: buildInstagramExternalPages() },
    [creatorsRoute]: { body: buildInstagramCreators({ creators }) },
    [libraryRoute]: { body: buildInstagramLibrary() },
    [postRoute]: { body: buildInstagramPostDetail() },
  })

  return renderQuestions()
}

function renderQuestions() {
  return renderWithProviders(<Questions />, {
    initialEntry: '/projects/p1',
    routePath: '/projects/:projectId',
  })
}

function buildLanguageSummary(
  overrides: Partial<InstagramCreatorLanguageSummary> = {},
): InstagramCreatorLanguageSummary {
  return {
    language: InstagramLanguage.PORTUGUESE,
    total: 0,
    measured: 0,
    medianViews: null,
    aboveNormal: null,
    belowNormal: null,
    withoutResult: null,
    withResult: 0,
    medianTimesNormal: null,
    connectionsMeasured: 0,
    withConnection: null,
    ...overrides,
  }
}

async function findQuestion(id: string): Promise<HTMLElement> {
  const items = await screen.findAllByRole('listitem')
  const question = items.find((item) => item.textContent?.startsWith(id))
  if (!question) throw new Error(`question ${id} not found`)
  return question
}

function findRow(handle: string): HTMLElement {
  const row = screen.getByRole('link', { name: `@${handle}` }).closest('tr')
  if (!row) throw new Error(`creator ${handle} not found`)
  return row
}

describe('Creator lists in question 6.4', () => {
  it('splits each language into library and third party list groups', async () => {
    renderCreators([buildInstagramCreator(), listed])

    const portuguese = await screen.findByRole('region', {
      name: 'Em português',
    })
    const english = screen.getByRole('region', { name: 'Em inglês' })

    expect(
      within(portuguese).getByRole('table', {
        name: 'Em português: com vídeo no acervo',
      }),
    ).toHaveTextContent('@criadora')
    expect(portuguese).toHaveTextContent('resultado parcial: 1 de 3 criadores em português')
    expect(english).toHaveTextContent('resultado parcial: 0 de 3 criadores em inglês')
    expect(english).toHaveTextContent('idioma da lista, não conferido na conta')
    expect(
      within(english).getByRole('table', {
        name: 'Em inglês: achados em listas de terceiros',
      }),
    ).toHaveTextContent('@listada')
    expect(within(english).getByRole('link', { name: 'ver lista ↗' })).toHaveAttribute(
      'href',
      'https://example.com/list',
    )
  })

  it('says what was not measured, with the reason, and marks a closed profile', async () => {
    const { user } = renderCreators([listed])
    await screen.findByRole('region', { name: 'Em inglês' })

    expect(findRow('listada')).toHaveTextContent('não medido: a lista não informa')
    expect(findRow('listada')).toHaveTextContent('perfil fechado ou removido')

    await user.click(screen.getByRole('button', { name: 'ver detalhe: @listada' }))

    expect(screen.getByText(/^visualizações habituais:/)).toHaveTextContent(
      'não medido: a aba de vídeos dele não foi lida com login',
    )
    expect(screen.getByText(/^ligações:/)).toHaveTextContent('não medido: a lista não diz')
  })

  it('opens the data of a creator and their video in the same row', async () => {
    const { user } = renderCreators([
      buildInstagramCreator({ connections: [], hasPartnershipNotice: null }),
    ])

    await user.click(await screen.findByRole('button', { name: 'ver detalhe: @criadora' }))

    expect(screen.getByText(/^visualizações habituais:/)).toHaveTextContent('de 8 vídeos')
    expect(screen.getByText(/^ligações:/)).toHaveTextContent('nenhum sinal visto')
    expect(screen.getByText('aviso de parceria no vídeo: não medido')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Vídeos no acervo' })).toHaveTextContent(
      '2,5 vezes o normal dele',
    )

    await user.click(screen.getByRole('button', { name: /ver vídeo post1/ }))

    expect(await screen.findByRole('region', { name: 'Lido na página' })).toBeInTheDocument()
  })

  it('gives the reason of a video that was not compared', async () => {
    const { user } = renderCreators([
      buildInstagramCreator({
        videos: [
          {
            code: 'post1',
            timesNormal: null,
            reason: InstagramCreatorVideoExclusion.CHOSEN_FROM_VIDEO_TAB,
          },
        ],
      }),
    ])

    await user.click(await screen.findByRole('button', { name: 'ver detalhe: @criadora' }))

    expect(screen.getByRole('list', { name: 'Vídeos no acervo' })).toHaveTextContent(
      'sem resultado: escolhido por estar entre os mais vistos da aba do criador',
    )
  })

  it('counts creators of other languages in one line and lists them', async () => {
    renderCreators([german])

    expect(
      await screen.findByText('1 criador fala em outro idioma e não foi analisado'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'vídeo post1 ↗', hidden: true })).toHaveAttribute(
      'href',
      'https://www.instagram.com/p/post1/',
    )
  })

  it('says that no creator was saved', async () => {
    renderCreators([])

    const lists = await findQuestion('6.4')

    expect(
      await within(lists).findByText('Nenhum criador gravado nesta coleta.'),
    ).toBeInTheDocument()
  })

  it('shows the error of the creators and loads them when trying again', async () => {
    let hasFailed = false
    mockApi({
      [collectionsRoute]: {
        body: { collections: [buildInstagramCollectionSummary()] },
      },
      [pagesRoute]: { body: buildInstagramExternalPages() },
      [libraryRoute]: { body: buildInstagramLibrary() },
      [creatorsRoute]: () => {
        if (hasFailed) return { body: buildInstagramCreators() }
        hasFailed = true
        return serverError
      },
    })
    const { user } = renderWithProviders(<Questions />, {
      initialEntry: '/projects/p1',
      routePath: '/projects/:projectId',
    })

    const lists = await findQuestion('6.4')

    expect(await within(lists).findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar os criadores.',
    )

    await user.click(within(lists).getByRole('button', { name: 'Tentar de novo' }))

    expect(await within(lists).findByRole('link', { name: '@criadora' })).toBeInTheDocument()
  })
})

const linked = buildInstagramCreator({
  handle: 'ligada',
  connections: [
    {
      kind: InstagramCreatorConnectionKind.COUPON,
      brand: 'Fathom',
      url: 'https://example.com/coupon',
      readAt: '2026-12-24T12:00:00.000Z',
    },
  ],
})

describe('Creator summary in question 6.1', () => {
  it('shows the numbers of each language and sets apart who has a brand connection', async () => {
    mockApi({
      [collectionsRoute]: {
        body: { collections: [buildInstagramCollectionSummary()] },
      },
      [pagesRoute]: { body: buildInstagramExternalPages() },
      [libraryRoute]: { body: buildInstagramLibrary() },
      [creatorsRoute]: {
        body: buildInstagramCreators({
          creators: [linked, buildInstagramCreator({ connections: [] })],
          summary: [
            buildLanguageSummary({
              total: 8,
              measured: 6,
              medianViews: 12000,
              aboveNormal: 3,
              belowNormal: 1,
              withoutResult: 2,
              withResult: 6,
              medianTimesNormal: 1.4,
              connectionsMeasured: 7,
              withConnection: 1,
            }),
            buildLanguageSummary({ language: InstagramLanguage.ENGLISH }),
            buildLanguageSummary({ language: InstagramLanguage.OTHER }),
          ],
        }),
      },
    })
    renderQuestions()

    const summary = await findQuestion('6.1')
    const portuguese = await within(summary).findByRole('region', {
      name: 'Resumo em português',
    })

    expect(portuguese).toHaveTextContent('8 criadores em português com vídeo no acervo')
    expect(portuguese).toHaveTextContent('visualizações habituais (medidos 6 de 8): 12 mil')
    expect(portuguese).toHaveTextContent('(6 com resultado): 1,4 vez o normal')
    expect(portuguese).toHaveTextContent(
      'melhor que o próprio normal: 3 · pior: 1 · sem resultado: 2',
    )
    expect(portuguese).toHaveTextContent('com sinal de ligação: 1 de 7 conferidos')
    expect(
      within(portuguese).getByRole('list', { name: 'Com ligação com marca' }),
    ).toHaveTextContent(/^@ligada: Fathom$/)
    expect(
      within(portuguese).getByRole('list', {
        name: 'Sem ligação vista',
        hidden: true,
      }),
    ).toHaveTextContent(/^@criadora: nenhum sinal visto$/)
    expect(within(summary).getByRole('region', { name: 'Resumo em inglês' })).toHaveTextContent(
      '0 criadores em inglês com vídeo no acervo',
    )
    expect(within(summary).queryByRole('region', { name: /outro idioma/ })).not.toBeInTheDocument()
  })

  it('says what was not measured when there are few creators', async () => {
    renderCreators([buildInstagramCreator()])

    const summary = await findQuestion('6.1')
    const portuguese = await within(summary).findByRole('region', {
      name: 'Resumo em português',
    })

    expect(portuguese).toHaveTextContent(
      'visualizações habituais (medidos 1 de 1): não medido: menos de 5 criadores medidos',
    )
    expect(portuguese).toHaveTextContent(
      '(1 com resultado): não medido: menos de 5 criadores com resultado',
    )
    expect(portuguese).toHaveTextContent(
      'melhor ou pior que o próprio normal: não medido: menos de 5 criadores medidos',
    )
  })

  it('says that no creator was saved', async () => {
    renderCreators([])

    const summary = await findQuestion('6.1')

    expect(
      await within(summary).findByText('Nenhum criador gravado nesta coleta.'),
    ).toBeInTheDocument()
  })

  it('says that the creators are loading', async () => {
    mockApi({
      [collectionsRoute]: {
        body: { collections: [buildInstagramCollectionSummary()] },
      },
      [pagesRoute]: { body: buildInstagramExternalPages() },
      [libraryRoute]: { body: buildInstagramLibrary() },
      [creatorsRoute]: () => new Promise<never>(() => {}),
    })
    renderQuestions()

    const summary = await findQuestion('6.1')

    expect(within(summary).getByRole('status')).toHaveTextContent('Carregando os criadores...')
  })

  it('shows the error of the creators and loads the summary when trying again', async () => {
    let hasFailed = false
    mockApi({
      [collectionsRoute]: {
        body: { collections: [buildInstagramCollectionSummary()] },
      },
      [pagesRoute]: { body: buildInstagramExternalPages() },
      [libraryRoute]: { body: buildInstagramLibrary() },
      [creatorsRoute]: () => {
        if (hasFailed) return { body: buildInstagramCreators() }
        hasFailed = true
        return serverError
      },
    })
    const { user } = renderQuestions()
    const summary = await findQuestion('6.1')

    await user.click(await within(summary).findByRole('button', { name: 'Tentar de novo' }))

    expect(
      await within(summary).findByRole('region', {
        name: 'Resumo em português',
      }),
    ).toBeInTheDocument()
  })
})
