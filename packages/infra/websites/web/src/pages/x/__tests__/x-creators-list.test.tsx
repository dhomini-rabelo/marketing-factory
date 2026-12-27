import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { XVideoWatched } from '@/api/models/x-competitor'
import { XContentLanguage, XCreatorType, XDisclosure } from '@/api/models/x-round-document'
import { XCreatorsList } from '@/pages/x/components/creators/x-creators-list'
import {
  findXBestVideo,
  summarizeXDisclosure,
  type XCreatorsFilter,
} from '@/pages/x/utils/x-creators'
import { buildCreator, buildCreatorsDocument, buildVideo, renderXSection } from './x-creators-fixtures'

const EXPECTED_COMPETITORS = ['tl;dv', 'Fathom'].map((name) => ({
  name,
  normalizedName: name.toLowerCase(),
}))

const EMPTY_METRICS = { views: null, likes: null, replies: null, reposts: null, bookmarks: null }

function buildMeasuredVideo(number: number, metrics: object, overrides: object = {}) {
  return buildVideo({
    url: `https://x.com/ana/status/${number}`,
    text: `Vídeo ${number}`,
    metrics: { ...EMPTY_METRICS, ...metrics },
    disclosure: XDisclosure.NOT_DECLARED,
    opened: false,
    video: null,
    ...overrides,
  })
}

const small = buildCreator({
  handle: 'bia',
  followers: 900,
  language: XContentLanguage.EN,
  videos: [
    buildMeasuredVideo(1, { bookmarks: 3 }, { tools: ['Fathom'] }),
    buildMeasuredVideo(
      2,
      { bookmarks: 40 },
      {
        tools: ['Fathom'],
        disclosure: XDisclosure.DECLARED,
        disclosureEvidence: '#ad',
        opened: true,
        video: { watched: XVideoWatched.PARTIAL, firstScene: 'Tela do app', firstLine: null },
      },
    ),
  ],
})
const unknown = buildCreator({
  handle: 'caio',
  followers: null,
  videos: [buildMeasuredVideo(3, { likes: 2, replies: 1, reposts: 1 })],
})
const big = buildCreator({
  handle: 'ana',
  followers: 50_000,
  type: XCreatorType.FOUNDER,
  videos: [buildMeasuredVideo(4, { bookmarks: 7 })],
})

const creators = buildCreatorsDocument({
  creators: [unknown, small, big],
  limits: { postsSeen: 3, notes: null, missing: [] },
})

function renderList(filter: XCreatorsFilter | null = null, focusKey?: string) {
  const onClearFilter = vi.fn()
  const view = renderXSection(
    <XCreatorsList creators={creators} filter={filter} onClearFilter={onClearFilter} />,
    { round: { creators, expectedCompetitors: EXPECTED_COMPETITORS }, focusKey },
  )

  return { ...view, onClearFilter }
}

function listCardNames() {
  const list = screen.getByRole('list', { name: 'Cartões de criadores' })
  return within(list)
    .queryAllByRole('listitem')
    .map((item) => item.getAttribute('aria-label'))
}

describe('contas dos criadores', () => {
  it('takes the most saved video and falls back to interactions', () => {
    expect(findXBestVideo(small.videos)).toMatchObject({
      video: { text: 'Vídeo 2' },
      isByBookmarks: true,
    })
    expect(findXBestVideo(unknown.videos)).toMatchObject({ isByBookmarks: false })
    expect(findXBestVideo([])).toBeUndefined()
  })

  it('only says there is no notice when every video has none', () => {
    expect(summarizeXDisclosure(small.videos)).toBe(XDisclosure.DECLARED)
    expect(summarizeXDisclosure(big.videos)).toBe(XDisclosure.NOT_DECLARED)
    expect(summarizeXDisclosure([...big.videos, buildVideo({ disclosure: XDisclosure.UNCLEAR })]))
      .toBe(XDisclosure.UNCLEAR)
  })
})

describe('lista de criadores', () => {
  it('orders by followers with unknown last and shows the card', () => {
    renderList()

    expect(listCardNames()).toEqual(['@ana', '@bia', '@caio'])
    const card = screen.getByRole('listitem', { name: '@bia' })
    expect(card).toHaveTextContent('Publicidade: Publicidade declarada')
    expect(card).toHaveTextContent('Prova: #ad')
    expect(card).toHaveTextContent('(mais salvo)@bia: “Vídeo 2” · salvos: 40')
    expect(card).toHaveTextContent('Primeira cena: Tela do app')
    expect(card).toHaveTextContent('Não foi aberto: ficou fora dos 12 escolhidos')
    expect(screen.getByRole('listitem', { name: '@caio' })).toHaveTextContent(
      'nenhum vídeo mostra salvos',
    )
    expect(screen.getByText('Sem aviso não quer dizer espontâneo.')).toBeInTheDocument()
  })

  it('combines the filters and says when nothing is left', async () => {
    const { user } = renderList()

    await user.selectOptions(screen.getByLabelText('Idioma'), XContentLanguage.EN)
    expect(listCardNames()).toEqual(['@bia'])

    await user.selectOptions(screen.getByLabelText('Publicidade'), XDisclosure.NOT_DECLARED)
    expect(listCardNames()).toEqual([])
    expect(screen.getByText('Nenhum criador com este filtro')).toBeInTheDocument()
  })

  it('writes the matrix filter and lets it be cleared', async () => {
    const { user, onClearFilter } = renderList({
      type: XCreatorType.EDUCATOR,
      language: XContentLanguage.EN,
    })

    expect(listCardNames()).toEqual(['@bia'])
    expect(screen.getByText(/Filtro da matriz: Ensino · Inglês/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'limpar filtro' }))
    expect(onClearFilter).toHaveBeenCalled()
  })

  it('clears the matrix filter and opens the card when the target video is hidden', () => {
    const { onClearFilter } = renderList(
      { type: XCreatorType.EDUCATOR, language: XContentLanguage.EN },
      'post:4',
    )

    expect(onClearFilter).toHaveBeenCalled()
  })

  it('opens the videos of the creator that owns the target video', () => {
    renderList(null, 'post:2')
    const card = screen.getByRole('listitem', { name: '@bia' })
    const groups = [...card.querySelectorAll('details')]

    expect(groups.map((group) => group.open)).toEqual([true, false, true])
  })

  it('records the reason when there is no creator', () => {
    const empty = buildCreatorsDocument({
      creators: [],
      limits: {
        postsSeen: 0,
        notes: null,
        missing: [{ field: 'creators', reason: 'A busca do X não abriu' }],
      },
    })
    renderXSection(<XCreatorsList creators={empty} filter={null} onClearFilter={vi.fn()} />)

    expect(screen.getByText('A busca do X não abriu')).toBeInTheDocument()
  })
})
