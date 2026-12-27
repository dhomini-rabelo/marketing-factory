import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import {
  InstagramCreatorFoundThroughKind,
  InstagramCreatorVideoExclusion,
  InstagramLanguage,
  type InstagramCreator,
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

  return renderWithProviders(<Questions />, {
    initialEntry: '/projects/p1',
    routePath: '/projects/:projectId',
  })
}

function findRow(handle: string): HTMLElement {
  const row = screen.getByRole('link', { name: `@${handle}` }).closest('tr')
  if (!row) throw new Error(`creator ${handle} not found`)
  return row
}

describe('Creator lists in question 6.4', () => {
  it('splits each language into library and third party list groups', async () => {
    renderCreators([buildInstagramCreator(), listed])

    const portuguese = await screen.findByRole('region', { name: 'Em português' })
    const english = screen.getByRole('region', { name: 'Em inglês' })

    expect(
      within(portuguese).getByRole('table', { name: 'Em português: com vídeo no acervo' }),
    ).toHaveTextContent('@criadora')
    expect(portuguese).toHaveTextContent('resultado parcial: 1 de 3 criadores em português')
    expect(english).toHaveTextContent('resultado parcial: 0 de 3 criadores em inglês')
    expect(english).toHaveTextContent('idioma da lista, não conferido na conta')
    expect(
      within(english).getByRole('table', { name: 'Em inglês: achados em listas de terceiros' }),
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

    expect(await screen.findByText('Nenhum criador gravado nesta coleta.')).toBeInTheDocument()
  })

  it('shows the error of the creators and loads them when trying again', async () => {
    let hasFailed = false
    mockApi({
      [collectionsRoute]: { body: { collections: [buildInstagramCollectionSummary()] } },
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

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar os criadores.',
    )

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByRole('link', { name: '@criadora' })).toBeInTheDocument()
  })
})
