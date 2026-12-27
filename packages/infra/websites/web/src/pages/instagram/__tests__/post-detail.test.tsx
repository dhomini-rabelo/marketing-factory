import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import {
  InstagramEndingType,
  InstagramFormat,
  InstagramProductMoment,
  InstagramSpeechOrText,
  InstagramTopic,
  InstagramTopicOrigin,
  InstagramWhoAppears,
  type InstagramPostDetail,
} from '@/api/models/instagram'
import { API_ROUTES } from '@/api/routes'
import { PostLibrary } from '@/pages/instagram/components/post-library/post-library'
import { PostSelectionProvider } from '@/pages/instagram/components/post-library/post-selection-provider'
import {
  buildInstagramCollectedLinks,
  buildInstagramCommentReading,
  buildInstagramLibrary,
  buildInstagramPost,
  buildInstagramPostDetail,
  buildInstagramProfile,
  buildInstagramTopicSummary,
} from '@/pages/instagram/utils/__tests__/instagram-factory'

const PROJECT_ID = 'p1'
const COLLECTION_ID = 'c1'
const CODE = 'DhA4AwBBTsq'
const LONG_CAPTION = `${'palavra '.repeat(60)}fim da legenda`
const WORD_BAIT =
  'pede para comentar uma palavra em troca de algo: os comentários não medem conversa'

const libraryRoute = `GET ${API_ROUTES.instagram.library(PROJECT_ID, COLLECTION_ID)}`
const linksRoute = `GET ${API_ROUTES.instagram.links(PROJECT_ID, COLLECTION_ID)}`
const postRoute = `GET ${API_ROUTES.instagram.post({ projectId: PROJECT_ID, collectionId: COLLECTION_ID, code: CODE })}`

const serverError = { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } }

const library = buildInstagramLibrary({
  topics: [buildInstagramTopicSummary({ topic: InstagramTopic.AI_MEETING_NOTES, posts: 1 })],
  topicOrder: [InstagramTopic.AI_MEETING_NOTES],
  posts: [buildInstagramPost({ code: CODE, account: 'conta' })],
})

const baseDetail = buildInstagramPostDetail({ code: CODE, account: 'conta' })

const filledDetail = buildInstagramPostDetail({
  ...baseDetail,
  publicPageViews: { value: 61805, readAt: '2026-12-24T14:19:00.000Z', reason: null },
  videoTabViews: {
    value: 70000,
    readAt: '2026-12-23T10:00:00.000Z',
    reason: null,
    handle: 'conta',
  },
  facts: {
    ...baseDetail.facts,
    likes: 2489,
    comments: 27,
    durationSeconds: 26.1,
    caption: LONG_CAPTION,
    ending: 'o gênio some',
  },
  claudeReading: {
    openingType: 'encenação',
    opening: 'Homem com caneca diante do notebook',
    structure: 'pedido, resposta e virada',
    whyItWorked: 'Hipótese: a situação é conhecida',
    comparedWith: null,
    tone: null,
    usesHumor: null,
    videoKind: null,
    productMoment: null,
    whoAppears: null,
    speechOrText: null,
    endingType: null,
    narrowSubjects: null,
  },
  notMeasured: {
    'facts.whatHappens': 'não descrito nesta leitura',
    'claudeReading.comparedWith': 'não comparado nesta leitura',
  },
  topics: [
    {
      topic: InstagramTopic.AI_MEETING_NOTES,
      confirmed: true,
      reason: 'leitura de teste da conta',
      origin: InstagramTopicOrigin.VIDEO_TAB,
      source: 'tldv.io',
    },
  ],
})

const emptyDetail = buildInstagramPostDetail({
  ...baseDetail,
  format: InstagramFormat.VIDEO,
  publicPageViews: { value: null, readAt: null, reason: 'a página pública não trouxe' },
  videoTabViews: { value: null, readAt: null, reason: null, handle: null },
  followers: { value: null, readAt: null, reason: 'perfil fechado', source: baseDetail.link },
  viewsPerFollower: null,
  viewsPerFollowerReason: null,
  facts: {
    ...baseDetail.facts,
    likes: null,
    caption: null,
    speech: null,
  },
  claudeReading: {
    openingType: null,
    opening: null,
    structure: null,
    whyItWorked: null,
    comparedWith: null,
    tone: null,
    usesHumor: null,
    videoKind: null,
    productMoment: null,
    whoAppears: null,
    speechOrText: null,
    endingType: null,
    narrowSubjects: null,
  },
  notMeasured: {
    'facts.likes': 'curtidas escondidas',
    'facts.caption': 'a página pública não trouxe a legenda',
    'claudeReading.opening': 'o vídeo não veio',
    'claudeReading.structure': 'o vídeo não veio',
  },
})

function mockLibrary(detail: InstagramPostDetail, links = buildInstagramCollectedLinks()) {
  return mockApi({
    [libraryRoute]: () => ({ body: library }),
    [linksRoute]: () => ({ body: links }),
    [postRoute]: () => ({ body: detail }),
  })
}

function renderLibrary() {
  const page = (
    <PostSelectionProvider collectionId={COLLECTION_ID}>
      <PostLibrary collectionId={COLLECTION_ID} />
    </PostSelectionProvider>
  )

  return renderWithProviders(page, {
    initialEntry: `/projects/${PROJECT_ID}`,
    routePath: '/projects/:projectId',
  })
}

async function openFirstPost() {
  const user = userEvent.setup()
  const [openButton] = await screen.findAllByRole('button', { name: 'abrir o post' })
  await user.click(openButton)
  return user
}

async function findPageSection() {
  return within(await screen.findByRole('region', { name: 'Lido na página' }))
}

function findReadingSection() {
  return within(screen.getByRole('region', { name: 'Leitura do Claude' }))
}

function readField(section: ReturnType<typeof within>, label: string) {
  return section.getByText(label).nextElementSibling?.textContent
}

describe('PostDetail', () => {
  it('fetches the post only after it is opened', async () => {
    const api = mockLibrary(filledDetail)
    const postPath = postRoute.replace('GET ', '')
    renderLibrary()
    await screen.findAllByRole('button', { name: 'abrir o post' })

    expect(screen.queryByRole('region', { name: 'Lido na página' })).not.toBeInTheDocument()
    expect(api.requestsTo('GET', postPath)).toHaveLength(0)

    await openFirstPost()

    expect(await findPageSection()).toBeTruthy()
    expect(api.requestsTo('GET', postPath)).toHaveLength(1)
  })

  it('separates what was read from the reading and dates both view counts', async () => {
    mockLibrary(filledDetail)
    renderLibrary()
    await openFirstPost()
    const page = await findPageSection()

    expect(readField(page, 'Visualizações na página pública (sem login)')).toBe(
      '61,8 millido em 24/12/2026 na página pública do post',
    )
    expect(readField(page, 'Visualizações na aba com login')).toBe(
      '70 millido em 23/12/2026 na aba de vídeos de @conta',
    )
    expect(readField(page, 'Curtidas')).toBe('2.489')
    expect(readField(page, 'Comentários')).toBe('27')
    expect(readField(page, 'Duração')).toBe('26 s')
    expect(readField(page, 'Como termina')).toBe('o gênio some')
    expect(readField(page, 'O que acontece no vídeo')).toBe(
      'não medido: não descrito nesta leitura',
    )
    expect(readField(page, 'Achado por')).toBe('pela conta @tldv.ioleitura de teste da conta')
    expect(page.queryByText(/Vídeo não assistido/)).not.toBeInTheDocument()

    const reading = findReadingSection()
    expect(readField(reading, 'Estrutura do vídeo')).toBe('pedido, resposta e virada')
    expect(readField(reading, 'Hipótese sobre o desempenho')).toBe('A situação é conhecida')
    expect(readField(reading, 'Com que foi comparado')).toBe(
      'não medido: não comparado nesta leitura',
    )
    expect(page.queryByText('Estrutura do vídeo')).not.toBeInTheDocument()
  })

  it('shows the product, who appears, speech, ending and subjects of the reading', async () => {
    mockLibrary(
      buildInstagramPostDetail({
        ...filledDetail,
        claudeReading: {
          ...filledDetail.claudeReading,
          productMoment: InstagramProductMoment.ONLY_AT_END,
          whoAppears: InstagramWhoAppears.HANDS_ONLY,
          speechOrText: InstagramSpeechOrText.SPEECH_AND_TEXT,
          endingType: InstagramEndingType.NO_ASK,
          narrowSubjects: ['gravar reunião', 'ata por e-mail'],
        },
      }),
    )
    renderLibrary()
    await openFirstPost()
    await findPageSection()
    const reading = findReadingSection()

    expect(readField(reading, 'Produto no vídeo')).toBe('produto só no fim')
    expect(readField(reading, 'Quem aparece')).toBe('só mãos')
    expect(readField(reading, 'Fala ou texto')).toBe('fala e texto na tela')
    expect(readField(reading, 'Tipo de final')).toBe('termina sem pedido')
    expect(readField(reading, 'Assuntos')).toBe('gravar reunião; ata por e-mail')
  })

  it('says why each classification of an old post is empty', async () => {
    const reason = 'não classificado nesta leitura'
    mockLibrary(
      buildInstagramPostDetail({
        ...filledDetail,
        notMeasured: {
          'claudeReading.productMoment': reason,
          'claudeReading.whoAppears': reason,
          'claudeReading.speechOrText': reason,
          'claudeReading.endingType': reason,
          'claudeReading.narrowSubjects': reason,
        },
      }),
    )
    renderLibrary()
    await openFirstPost()
    await findPageSection()
    const reading = findReadingSection()

    for (const label of [
      'Produto no vídeo',
      'Quem aparece',
      'Fala ou texto',
      'Tipo de final',
      'Assuntos',
    ]) {
      expect(readField(reading, label)).toBe(`não medido: ${reason}`)
    }
  })

  it('shows an excerpt of the caption outside the competitor accounts', async () => {
    mockLibrary(filledDetail)
    renderLibrary()
    await openFirstPost()
    const page = await findPageSection()

    const caption = readField(page, 'Trecho da legenda') ?? ''
    expect(caption.length).toBeLessThanOrEqual(301)
    expect(caption).toMatch(/…$/)
    expect(caption).not.toContain('fim da legenda')
  })

  it('shows the whole caption of a competitor account', async () => {
    const profiles = [buildInstagramProfile({ handle: 'conta', competitorId: 'concorrente' })]
    mockLibrary(filledDetail, buildInstagramCollectedLinks({ profiles }))
    renderLibrary()
    await openFirstPost()

    expect(await screen.findByText(LONG_CAPTION)).toBeInTheDocument()
    expect(screen.getByText('Legenda')).toBeInTheDocument()
  })

  it('says that the video was not watched and why each field is empty', async () => {
    mockLibrary(emptyDetail)
    renderLibrary()
    await openFirstPost()
    const page = await findPageSection()

    expect(page.getByText(/Vídeo não assistido/)).toBeInTheDocument()
    expect(readField(page, 'Visualizações na página pública (sem login)')).toBe(
      'não medido: a página pública não trouxe',
    )
    expect(readField(page, 'Visualizações na aba com login')).toBe('não medido')
    expect(readField(page, 'Seguidores')).toBe('não medido: perfil fechado')
    expect(readField(page, 'Curtidas')).toBe('não medido: curtidas escondidas')
    expect(readField(page, 'Trecho da legenda')).toBe(
      'não medido: a página pública não trouxe a legenda',
    )
    expect(readField(page, 'Como começa')).toBe('não medido: o vídeo não veio')
    expect(readField(page, 'O que se diz')).toBe(
      'não medido: gravado antes de o app aceitar este campo',
    )
    expect(readField(findReadingSection(), 'Estrutura do vídeo')).toBe(
      'não medido: o vídeo não veio',
    )
  })

  it('shows the whole speech of an account that is not a competitor', async () => {
    const speech = [
      { startSeconds: 0, endSeconds: 2, text: 'Pare de anotar.' },
      { startSeconds: 2, endSeconds: 5, text: 'Deixe a ferramenta gravar.' },
    ]
    mockLibrary(
      buildInstagramPostDetail({ ...filledDetail, facts: { ...filledDetail.facts, speech } }),
    )
    renderLibrary()
    await openFirstPost()

    expect(readField(await findPageSection(), 'O que se diz')).toBe(
      'Pare de anotar. Deixe a ferramenta gravar.',
    )
  })

  it.each([
    { asksForWordComment: true, hasNotice: true },
    { asksForWordComment: false, hasNotice: false },
    { asksForWordComment: null, hasNotice: false },
  ])(
    'warns on the row and on the comments field when asking for a word is $asksForWordComment',
    async ({ asksForWordComment, hasNotice }) => {
      const post = buildInstagramPost({ code: CODE, account: 'conta' })
      mockApi({
        [libraryRoute]: () => ({
          body: { ...library, posts: [{ ...post, facts: { ...post.facts, asksForWordComment } }] },
        }),
        [linksRoute]: () => ({ body: buildInstagramCollectedLinks() }),
        [postRoute]: () => ({
          body: { ...filledDetail, facts: { ...filledDetail.facts, asksForWordComment } },
        }),
      })
      renderLibrary()
      const rows = await screen.findAllByRole('button', { name: 'abrir o post' })

      expect(screen.queryAllByText(WORD_BAIT)).toHaveLength(hasNotice ? rows.length : 0)

      await openFirstPost()
      const page = await findPageSection()

      expect(page.queryAllByText(WORD_BAIT)).toHaveLength(hasNotice ? 1 : 0)
    },
  )

  it('treats a text saved empty as not measured, with its reason', async () => {
    mockLibrary(
      buildInstagramPostDetail({
        ...filledDetail,
        facts: { ...filledDetail.facts, screenText: '', ending: '' },
        claudeReading: { ...filledDetail.claudeReading, opening: '' },
        notMeasured: { 'facts.ending': 'o vídeo não veio inteiro' },
      }),
    )
    renderLibrary()
    await openFirstPost()
    const page = await findPageSection()

    expect(readField(page, 'Texto na tela')).toBe('não medido')
    expect(readField(page, 'Como começa')).toBe('não medido')
    expect(readField(page, 'Como termina')).toBe('não medido: o vídeo não veio inteiro')
    expect(page.getByText(/Vídeo não assistido/)).toBeInTheDocument()
  })

  it('hides the cited account in the whole caption of a competitor', async () => {
    const profiles = [buildInstagramProfile({ handle: 'conta', competitorId: 'concorrente' })]
    mockLibrary(
      buildInstagramPostDetail({
        ...filledDetail,
        facts: { ...filledDetail.facts, caption: 'Feito com @(conta) hoje' },
      }),
      buildInstagramCollectedLinks({ profiles }),
    )
    renderLibrary()
    await openFirstPost()
    const page = await findPageSection()

    expect(await page.findByText('Legenda')).toBeInTheDocument()
    expect(readField(page, 'Legenda')).toBe('Feito com [conta citada] hoje')
  })

  it('says how the post was found only by its confirmed themes', async () => {
    mockLibrary(
      buildInstagramPostDetail({
        ...filledDetail,
        topics: [
          ...filledDetail.topics,
          {
            topic: InstagramTopic.SALES,
            confirmed: false,
            reason: 'tema descartado',
            origin: InstagramTopicOrigin.HASHTAG,
            source: 'vendas',
          },
        ],
      }),
    )
    renderLibrary()
    await openFirstPost()
    const page = await findPageSection()

    expect(readField(page, 'Achado por')).toBe('pela conta @tldv.ioleitura de teste da conta')
  })

  it('keeps the library on screen when only the post fails, and retries', async () => {
    let attempts = 0
    mockApi({
      [libraryRoute]: () => ({ body: library }),
      [linksRoute]: () => ({ body: buildInstagramCollectedLinks() }),
      [postRoute]: () => {
        attempts += 1
        return attempts === 1 ? serverError : { body: filledDetail }
      },
    })
    renderLibrary()
    const user = await openFirstPost()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar o post.')
    expect(screen.getAllByRole('link').length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))

    expect(await findPageSection()).toBeTruthy()
  })

  it('keeps the opened post on screen when reading it again fails', async () => {
    let isApiDown = false
    mockApi({
      [libraryRoute]: () => ({ body: library }),
      [linksRoute]: () => ({ body: buildInstagramCollectedLinks() }),
      [postRoute]: () => (isApiDown ? serverError : { body: filledDetail }),
    })
    const { queryClient } = renderLibrary()
    await openFirstPost()
    await findPageSection()

    isApiDown = true
    await act(async () => {
      await queryClient.refetchQueries()
      await new Promise((resolve) => setTimeout(resolve))
    })

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(readField(await findPageSection(), 'Curtidas')).toBe('2.489')
  })

  it('never shows the data of a post as the data of another one', async () => {
    const otherCode = 'DhB5BxxCCur'
    const otherPostRoute = `GET ${API_ROUTES.instagram.post({ projectId: PROJECT_ID, collectionId: COLLECTION_ID, code: otherCode })}`
    mockApi({
      [libraryRoute]: () => ({
        body: buildInstagramLibrary({
          ...library,
          topics: [
            buildInstagramTopicSummary({ topic: InstagramTopic.AI_MEETING_NOTES, posts: 2 }),
          ],
          posts: [...library.posts, buildInstagramPost({ code: otherCode, account: 'outra' })],
        }),
      }),
      [linksRoute]: () => ({ body: buildInstagramCollectedLinks() }),
      [postRoute]: () => ({ body: filledDetail }),
      [otherPostRoute]: () => serverError,
    })
    renderLibrary()
    const user = await openFirstPost()
    await findPageSection()
    const [otherOpenButton] = screen.getAllByRole('button', { name: 'abrir o post' })
    const otherRow = within(otherOpenButton.closest('li')!)

    await user.click(otherOpenButton)

    expect(await otherRow.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar o post.',
    )
    expect(otherRow.queryByRole('region', { name: 'Lido na página' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('region', { name: 'Lido na página' })).toHaveLength(1)
  })

  it('closes the opened post', async () => {
    mockLibrary(filledDetail)
    renderLibrary()
    const user = await openFirstPost()
    await findPageSection()

    await user.click(screen.getByRole('button', { name: 'fechar o post' }))

    expect(screen.queryByRole('region', { name: 'Lido na página' })).not.toBeInTheDocument()
  })
})

async function openComments(commentReading: InstagramPostDetail['commentReading']) {
  mockLibrary(buildInstagramPostDetail({ ...filledDetail, commentReading }))
  renderLibrary()
  const user = await openFirstPost()
  const section = within(await screen.findByRole('region', { name: 'Comentários do post' }))
  return { user, section }
}

describe('PostComments', () => {
  it('counts what was read and keeps the list closed until asked', async () => {
    const { user, section } = await openComments(buildInstagramCommentReading())
    const comment = section.getByText('Qual ferramenta grava a chamada?')

    expect(section.getByText('1 lido de 27, em 24/12/2026')).toBeInTheDocument()
    expect(comment).not.toBeVisible()

    await user.click(section.getByText('ver os comentários lidos'))

    expect(comment).toBeVisible()
    expect(section.getByText('pergunta')).toBeVisible()
  })

  it('says that the total was not measured', async () => {
    const { section } = await openComments(buildInstagramCommentReading({ totalCount: null }))

    expect(section.getByText('1 lido, total não medido, em 24/12/2026')).toBeInTheDocument()
  })

  it('shows no list when no comment was read', async () => {
    const { section } = await openComments(
      buildInstagramCommentReading({ comments: [], readCount: 0 }),
    )

    expect(section.getByText('0 lidos de 27, em 24/12/2026')).toBeInTheDocument()
    expect(section.queryByText('ver os comentários lidos')).not.toBeInTheDocument()
  })

  it.each([
    {
      name: 'the reading says why',
      reading: buildInstagramCommentReading({
        comments: null,
        readCount: null,
        notMeasured: { comments: 'comentários fechados' },
      }),
      text: 'comentários: não medido: comentários fechados',
    },
    {
      name: 'no reading was saved',
      reading: null,
      text: 'comentários: não medido: nenhuma leitura de comentários deste post foi gravada',
    },
  ])('says that comments were not measured when $name', async ({ reading, text }) => {
    const { section } = await openComments(reading)

    expect(section.getByText(text)).toBeInTheDocument()
    expect(section.queryByText('ver os comentários lidos')).not.toBeInTheDocument()
  })
})
