import { screen, within } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import {
  InstagramAccountType,
  InstagramFormat,
  InstagramLanguage,
  type InstagramLibraryPost,
  InstagramTimesNormalReason,
  InstagramTopic,
} from '@/api/models/instagram'
import { API_ROUTES } from '@/api/routes'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { PostLibrary } from '@/pages/instagram/components/post-library/post-library'
import { PostSelectionProvider } from '@/pages/instagram/components/post-library/post-selection-provider'
import {
  buildInstagramLibrary,
  buildInstagramPost,
} from '@/pages/instagram/utils/__tests__/instagram-factory'

const PROJECT_ID = 'p1'
const COLLECTION_ID = 'c1'
const CLEAR_LABEL = 'limpar filtros e voltar aos temas'
const NO_RESULT_TEXT = 'Nenhum post do acervo atende a este filtro.'

type PostData = {
  code: string
  views?: number | null
  viewsPerFollower?: number | null
  timesNormal?: number | null
  openingType?: string | null
} & Partial<InstagramLibraryPost>

function buildPost({ views = 1000, openingType = null, ...overrides }: PostData) {
  const post = buildInstagramPost(overrides)

  return {
    ...post,
    publicPageViews: { ...post.publicPageViews, value: views },
    claudeReading: { ...post.claudeReading, openingType },
  }
}

const differentPosts = [
  buildPost({
    code: 'match',
    topics: [InstagramTopic.AI_TOOLS],
    language: InstagramLanguage.ENGLISH,
    accountType: InstagramAccountType.CREATOR,
    format: InstagramFormat.PHOTO,
    openingType: 'pergunta',
    publishedAt: '2026-12-10T12:00:00.000Z',
  }),
  buildPost({
    code: 'other',
    topics: [InstagramTopic.AI_MEETING_NOTES],
    language: InstagramLanguage.PORTUGUESE,
    accountType: InstagramAccountType.BRAND,
    format: InstagramFormat.VIDEO,
    openingType: 'promessa',
    publishedAt: '2025-01-10T12:00:00.000Z',
  }),
]

async function renderCollected(posts: InstagramLibraryPost[]) {
  mockApi({
    [`GET ${API_ROUTES.instagram.library(PROJECT_ID, COLLECTION_ID)}`]: {
      body: buildInstagramLibrary({ posts }),
    },
  })
  const page = (
    <PostSelectionProvider collectionId={COLLECTION_ID}>
      <PostLibrary collectionId={COLLECTION_ID} />
    </PostSelectionProvider>
  )
  const view = renderWithProviders(page, {
    initialEntry: `/projects/${PROJECT_ID}`,
    routePath: '/projects/:projectId',
  })
  await screen.findByRole('combobox', { name: 'Ordenar por' })

  return view
}

function getSelect(name: string) {
  return screen.getByRole('combobox', { name })
}

function findFilteredPart() {
  const heading = screen.getByRole('heading', { level: 3, name: /com este filtro$/ })
  return heading.closest('header')!.parentElement!
}

function listShownCodes() {
  return within(findFilteredPart())
    .getAllByRole('link')
    .map((link) => link.getAttribute('href')!.split('/').at(-2))
}

function CollectionSwitcher() {
  const [collectionId, setCollectionId] = useState(COLLECTION_ID)

  return (
    <>
      {[COLLECTION_ID, 'c2'].map((id) => (
        <button key={id} type="button" onClick={() => setCollectionId(id)}>
          {id}
        </button>
      ))}
      <PostSelectionProvider collectionId={collectionId}>
        <PostLibrary collectionId={collectionId} />
      </PostSelectionProvider>
    </>
  )
}

describe('PostLibrary filters and order', () => {
  it('should offer account and opening type only when a value was read', async () => {
    await renderCollected([buildPost({ code: 'a' })])

    expect(screen.getAllByRole('combobox').map((select) => select.getAttribute('aria-label'))).toEqual(
      ['Tema', 'Idioma', 'Formato', 'Período', 'Ordenar por'],
    )
  })

  it.each([
    { field: 'Tema', value: InstagramTopic.AI_TOOLS },
    { field: 'Idioma', value: InstagramLanguage.ENGLISH },
    { field: 'Tipo de conta', value: InstagramAccountType.CREATOR },
    { field: 'Formato', value: InstagramFormat.PHOTO },
    { field: 'Tipo de abertura', value: 'pergunta' },
    { field: 'Período', value: '30' },
  ])('should filter by $field', async ({ field, value }) => {
    const { user } = await renderCollected(differentPosts)

    await user.selectOptions(getSelect(field), value)

    expect(listShownCodes()).toEqual(['match'])
    expect(screen.getByRole('heading', { level: 3, name: '1 post com este filtro' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Maiores resultados' })).not.toBeInTheDocument()
  })

  it('should filter the posts whose value was not measured', async () => {
    const { user } = await renderCollected([
      buildPost({ code: 'measured' }),
      buildPost({ code: 'unmeasured', language: null }),
    ])

    await user.selectOptions(getSelect('Idioma'), 'não medido')

    expect(listShownCodes()).toEqual(['unmeasured'])
  })

  it('should combine filters and say when none of the posts matches', async () => {
    const { user } = await renderCollected(differentPosts)

    await user.selectOptions(getSelect('Idioma'), InstagramLanguage.ENGLISH)
    await user.selectOptions(getSelect('Formato'), InstagramFormat.PHOTO)
    expect(listShownCodes()).toEqual(['match'])

    await user.selectOptions(getSelect('Formato'), InstagramFormat.VIDEO)

    expect(screen.getByText(NO_RESULT_TEXT)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: '0 posts com este filtro' })).toBeInTheDocument()
  })

  it('should go back to the themes when the filters are cleared', async () => {
    const { user } = await renderCollected(differentPosts)
    expect(screen.queryByRole('button', { name: CLEAR_LABEL })).not.toBeInTheDocument()
    await user.selectOptions(getSelect('Idioma'), InstagramLanguage.ENGLISH)

    await user.click(screen.getByRole('button', { name: CLEAR_LABEL }))

    expect(getSelect('Idioma')).toHaveValue('')
    expect(screen.getByRole('heading', { name: 'Maiores resultados' })).toBeInTheDocument()
  })

  it.each([
    { sort: 'viewsPerFollower', order: ['second', 'first', 'without'] },
    { sort: 'timesNormal', order: ['first', 'second', 'without'] },
  ])('should order by $sort with the post without the number last', async ({ sort, order }) => {
    const { user } = await renderCollected([
      buildPost({
        code: 'without',
        views: 9000,
        viewsPerFollower: null,
        timesNormal: null,
        publishedAt: '2026-12-03T12:00:00.000Z',
      }),
      buildPost({
        code: 'first',
        views: 100,
        viewsPerFollower: 1,
        timesNormal: 8,
        publishedAt: '2026-12-01T12:00:00.000Z',
      }),
      buildPost({
        code: 'second',
        views: 200,
        viewsPerFollower: 5,
        timesNormal: 4,
        publishedAt: '2026-12-02T12:00:00.000Z',
      }),
    ])

    await user.selectOptions(getSelect('Ordenar por'), sort)

    expect(listShownCodes()).toEqual(order)
    expect(within(findFilteredPart()).getAllByRole('listitem').at(-1)).toHaveTextContent('não medido')
  })

  it('should order by the most recent date', async () => {
    const { user } = await renderCollected([
      buildPost({ code: 'oldest', views: 900, publishedAt: '2026-12-01T12:00:00.000Z' }),
      buildPost({ code: 'newest', views: 100, publishedAt: '2026-12-03T12:00:00.000Z' }),
      buildPost({ code: 'middle', views: 500, publishedAt: '2026-12-02T12:00:00.000Z' }),
    ])

    await user.selectOptions(getSelect('Ordenar por'), 'date')

    expect(listShownCodes()).toEqual(['newest', 'middle', 'oldest'])
  })

  it('should name the login tab as the source of times the normal', async () => {
    const { user } = await renderCollected([buildPost({ code: 'a', timesNormal: 2 })])

    await user.selectOptions(getSelect('Ordenar por'), 'vezes o normal da conta (aba com login)')

    expect(
      screen.getByText(
        'ordem: vezes o normal da conta (aba com login); sem o número, vai para o fim',
      ),
    ).toBeInTheDocument()
  })

  it('should clear the filters when changing to a collection already read', async () => {
    const libraryRoute = (collectionId: string) =>
      `GET ${API_ROUTES.instagram.library(PROJECT_ID, collectionId)}`
    mockApi({
      [libraryRoute(COLLECTION_ID)]: { body: buildInstagramLibrary({ posts: differentPosts }) },
      [libraryRoute('c2')]: {
        body: buildInstagramLibrary({ collectionId: 'c2', posts: differentPosts }),
      },
    })
    const { user } = renderWithProviders(<CollectionSwitcher />, {
      initialEntry: `/projects/${PROJECT_ID}`,
      routePath: '/projects/:projectId',
    })
    await screen.findByRole('combobox', { name: 'Ordenar por' })
    await user.click(screen.getByRole('button', { name: 'c2' }))
    await screen.findByRole('combobox', { name: 'Ordenar por' })
    await user.click(screen.getByRole('button', { name: COLLECTION_ID }))
    await user.selectOptions(getSelect('Idioma'), InstagramLanguage.ENGLISH)

    await user.click(screen.getByRole('button', { name: 'c2' }))

    expect(getSelect('Idioma')).toHaveValue('')
    expect(screen.queryByRole('button', { name: CLEAR_LABEL })).not.toBeInTheDocument()
  })

  it('should say when no post has the number of the chosen order', async () => {
    const { user } = await renderCollected([buildPost({ code: 'a', viewsPerFollower: null })])

    await user.selectOptions(getSelect('Ordenar por'), 'viewsPerFollower')

    expect(
      screen.getByText('ordem: visualizações por seguidor; nenhum destes posts tem esse número'),
    ).toBeInTheDocument()
  })

  it('should order by views with the unmeasured post last', async () => {
    const { user } = await renderCollected([
      buildPost({ code: 'without', views: null }),
      buildPost({ code: 'small', views: 10 }),
      buildPost({ code: 'large', views: 500 }),
    ])

    await user.selectOptions(getSelect('Formato'), InstagramFormat.VIDEO)

    expect(listShownCodes()).toEqual(['large', 'small', 'without'])
    expect(within(findFilteredPart()).getAllByRole('listitem').at(-1)).toHaveTextContent('não medido')
  })

  it('should keep the divergent post last when ordering by times the normal', async () => {
    const { user } = await renderCollected([
      buildPost({
        code: 'divergent',
        views: 9000,
        timesNormal: null,
        timesNormalReason: InstagramTimesNormalReason.VIEWS_DIVERGE,
      }),
      buildPost({ code: 'compared', views: 10, timesNormal: 0.5 }),
    ])

    await user.selectOptions(getSelect('Ordenar por'), 'timesNormal')

    expect(listShownCodes()).toEqual(['compared', 'divergent'])
    expect(within(findFilteredPart()).getAllByRole('listitem').at(-1)).toHaveTextContent(
      'não comparado: os dois números não batem',
    )
  })

  it('should show ten filtered posts and reveal the others on demand', async () => {
    const { user } = await renderCollected(
      Array.from({ length: 12 }, (_, index) => buildPost({ code: `post-${index}` })),
    )
    await user.selectOptions(getSelect('Formato'), InstagramFormat.VIDEO)
    expect(listShownCodes()).toHaveLength(10)

    await user.click(screen.getByRole('button', { name: 'Ver os 12 posts' }))

    expect(listShownCodes()).toHaveLength(12)
  })
})
