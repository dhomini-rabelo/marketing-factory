import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  TiktokAccountConfirmation,
  TiktokQueryStatus,
  TiktokStatementKind,
  TiktokVideoGroup,
  type TiktokDescribedVideo,
  type TiktokPagesStudy,
  type TiktokPost,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import {
  makeTiktokAd,
  makeTiktokAnnotationEvidence,
  makeTiktokRoundData,
  makeTiktokInsideVideo,
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokSavedPage,
  makeTiktokVideoSearch,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { ContentCategoryHashtags } from '@/pages/channel/tiktok/components/chapters/content/content-category-hashtags'
import { ContentSearch } from '@/pages/channel/tiktok/components/chapters/content/content-search'
import { ContentSection } from '@/pages/channel/tiktok/components/chapters/content/content-section'

function videoId(sequence: number) {
  return makeVideoId('2026-04-03T12:00:00Z', sequence)
}

function hypothesis(text: string) {
  return { kind: TiktokStatementKind.HYPOTHESIS as const, text }
}

function post(sequence: number, account: string, overrides: Partial<TiktokPost> = {}) {
  return makeTiktokPost({
    videoId: videoId(sequence),
    account,
    views: '12.000',
    format: hypothesis('demonstração'),
    ...overrides,
  })
}

function search(item: number, posts: TiktokPost[], term = 'ata de reunião') {
  return makeTiktokVideoSearch({ item, term, brand: null, videoIds: posts.map((entry) => entry.videoId) })
}

function renderSearch(study: Partial<TiktokPagesStudy>, data: Partial<TiktokRoundData> = {}) {
  const tiktokPages = makeTiktokPages({
    pages: [19, 20, 21].map((item) => makeTiktokSavedPage({ item, readAt: '2026-12-20T12:00:00Z' })),
    posts: [],
    searches: [],
    profiles: [],
    insideVideos: [],
    ...study,
  })

  return renderTiktokRound(<ContentSearch />, { data: { scriptVersion: 2, tiktokPages, ...data } })
}

function readRows() {
  const table = screen.getByRole('table', { name: 'Busca da categoria' })

  return within(table).getAllByRole('row').slice(1)
}

function readCells(row: HTMLElement) {
  return [...row.children].map((cell) => cell.textContent)
}

describe('TikTok category search', () => {
  it('renders nothing for a round without saved pages', () => {
    const { container } = renderTiktokRound(<ContentSearch />)

    expect(container).toBeEmptyDOMElement()
  })

  it('shows the six searches as not collected when none was saved', () => {
    renderSearch({})

    expect(screen.getByRole('heading', { name: 'Busca da categoria' })).toBeInTheDocument()
    expect(
      screen.getByText('Ainda não sabemos quem aparece na busca: nenhuma das 6 buscas foi coletada.'),
    ).toBeInTheDocument()
    expect(readRows()).toHaveLength(6)
    expect(readCells(readRows()[0])).toEqual([
      'ata de reunião',
      'português',
      'não coletado',
      'não coletado',
      'não coletado',
    ])
    expect(screen.queryByText(/a ordem é a da página salva/)).not.toBeInTheDocument()
    expect(screen.queryByText(/na ordem da busca/)).not.toBeInTheDocument()
  })

  it('writes three different absences and leaves the language out of another term', () => {
    renderSearch(
      { searches: [search(21, [], 'pauta de reunião')] },
      { queries: [{ number: 20, status: TiktokQueryStatus.NOT_SEEN, reason: 'a página pediu captcha' }] },
    )

    const [notSaved, withReason, empty] = readRows()

    expect(readCells(notSaved).slice(2)).toEqual(Array(3).fill('não coletado'))
    expect(readCells(withReason).slice(2)).toEqual(Array(3).fill('não coletado: a página pediu captcha'))
    expect(readCells(empty)).toEqual(['pauta de reunião', 'termo diferente do roteiro', ...Array(3).fill('nenhum vídeo achado')])
    expect(within(empty).getAllByText('nenhum vídeo achado')[0]).toHaveClass('italic', 'text-attention')
    expect(screen.getByText(/a ordem é a da página salva; outra pessoa pode ver outra ordem\./)).toHaveTextContent(
      'lido em 20/12/2026',
    )
  })

  it('sums up who appears, formats and views of a saved search', () => {
    const posts = [
      post(1, 'ana'),
      post(2, 'tldv.io'),
      post(3, 'ana'),
      post(4, 'bia', { format: hypothesis('tela') }),
      post(5, 'caio', { format: { missing: 'não dá para saber' } }),
      post(6, 'duda', { format: { missing: 'não dá para saber' } }),
    ]

    renderSearch({ posts, profiles: [makeTiktokProfile({ account: 'tldv.io' })], searches: [search(19, posts)] })

    const [, , who, formats, views] = [...readRows()[0].children] as HTMLElement[]

    expect(who).toHaveTextContent('6 vídeos de 5 contas')
    expect(within(who).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '@ana',
      '@tldv.io · marca tl;dv',
      '@bia',
    ])
    expect(formats).toHaveTextContent('demonstração: 3 de 6')
    expect(formats).toHaveTextContent('tela: 1 de 6')
    expect(formats).toHaveTextContent('2 sem formato classificado')
    expect(formats).toHaveTextContent('Hipótese')
    expect(views).toHaveTextContent('mediana de 12.000')
  })

  it('says there is no data when no video has a format or views', () => {
    const missing = { missing: 'não dá para saber' }
    const posts = [post(1, 'ana', { format: missing, views: missing })]

    renderSearch({ posts, searches: [search(19, posts)] })

    expect(readCells(readRows()[0]).slice(2)).toEqual(['1 vídeo de 1 conta@ana', 'formato: sem dado', 'sem dado'])
  })

  it('says how many videos were left out of the median', () => {
    const missing = { missing: 'não apareceu' }
    const posts = [post(1, 'ana'), post(2, 'bia', { views: missing }), post(3, 'caio', { views: missing })]

    renderSearch({ posts, searches: [search(19, posts)] })

    expect(readCells(readRows()[0])[4]).toBe('mediana de 12.0002 sem visualização, fora da conta')
  })

  it.each([
    [['a', 'b', 'c', 'd'], 'e mais 1 formato'],
    [['a', 'b', 'c', 'd', 'e'], 'e mais 2 formatos'],
  ])('says how many formats were left out of %s', (formats, leftOut) => {
    const posts = formats.map((format, index) => post(index + 1, 'ana', { format: hypothesis(format) }))

    renderSearch({ posts, searches: [search(19, posts)] })

    expect(within(readRows()[0]).getByText(leftOut)).toBeInTheDocument()
  })

  it('explains the median only when a search has videos', () => {
    const posts = [post(1, 'ana')]
    const explanation = 'Mediana: metade dos vídeos teve mais visualizações que esse número e metade teve menos.'
    const { unmount } = renderSearch({ posts, searches: [search(19, posts)] })

    expect(screen.getByText(explanation)).toBeInTheDocument()

    unmount()
    renderSearch({ searches: [search(19, [])] })

    expect(screen.queryByText(explanation)).not.toBeInTheDocument()
  })

  it('marks the brand of a video whose account is beyond the first three', () => {
    const posts = ['ana', 'bia', 'caio', 'otter.ai', 'tldv.io'].map((account, index) => post(index + 1, account))

    renderSearch({
      posts,
      searches: [search(19, posts)],
      profiles: [
        makeTiktokProfile({
          owner: { brand: 'Otter' },
          account: 'otter.ai',
          confirmation: TiktokAccountConfirmation.UNCONFIRMED,
        }),
        makeTiktokProfile({ item: 2, account: 'tldv.io' }),
      ],
    })

    const videos = within(screen.getByRole('list', { name: 'Vídeos de "ata de reunião"' })).getAllByRole('listitem')

    expect(videos[3]).toHaveTextContent('4º · @otter.ai · marca Otter (conta não confirmada) · 12.000')
    expect(videos[4]).toHaveTextContent('5º · @tldv.io · marca tl;dv · 12.000')
    expect(videos[0]).not.toHaveTextContent('marca')
  })

  it('lists each video in the page order with its link, country and caption', () => {
    const posts = [
      post(2, 'bia', { views: '154.600' }),
      post(1, 'ana', {
        views: { missing: 'não apareceu' },
        caption: { missing: 'não apareceu' },
        format: { missing: 'não dá para saber' },
      }),
    ]

    renderSearch({
      posts,
      searches: [search(19, posts)],
      insideVideos: [makeTiktokInsideVideo({ videoId: videoId(2), country: 'BR' })],
    })

    expect(screen.getByText('Vídeos de "ata de reunião", na ordem da busca')).toBeInTheDocument()

    const [first, second] = within(screen.getByRole('list', { name: 'Vídeos de "ata de reunião"' })).getAllByRole(
      'listitem',
    )

    expect(first).toHaveTextContent('1º · @bia · 154.600 visualizações · 03/04/2026 · demonstração')
    expect(first).toHaveTextContent('Brasil')
    expect(first).toHaveTextContent('Sua ata pronta em um minuto')
    expect(second).toHaveTextContent('2º · @ana · visualizações: sem dado · 03/04/2026 · formato: sem dado')
    expect(second).toHaveTextContent('país não confirmado')
    expect(second).toHaveTextContent('legenda: sem dado')

    const link = within(first).getByRole('link', { name: '@bia' })

    expect(link).toHaveAttribute('href', posts[0].url)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(within(second).getByRole('link', { name: '@ana' })).toHaveAttribute('href', posts[1].url)
  })

  it('shows five videos and reveals the others on demand', async () => {
    const posts = Array.from({ length: 7 }, (_, index) => post(index + 1, `conta${index + 1}`))

    renderSearch({ posts, searches: [search(19, posts)] })

    const list = screen.getByRole('list', { name: 'Vídeos de "ata de reunião"' })

    expect(within(list).getAllByRole('listitem')).toHaveLength(5)

    await userEvent.click(screen.getByRole('button', { name: 'ver mais 2', hidden: true }))

    expect(within(list).getAllByRole('listitem')).toHaveLength(7)
  })
})

function renderHashtags(study: Partial<TiktokPagesStudy>) {
  const tiktokPages = makeTiktokPages({ posts: [], searches: [], profiles: [], insideVideos: [], ...study })

  return renderTiktokRound(<ContentCategoryHashtags />, { data: { scriptVersion: 2, tiktokPages } })
}

describe('TikTok category hashtags', () => {
  it('renders nothing for a round without saved pages', () => {
    const { container } = renderTiktokRound(<ContentCategoryHashtags />)

    expect(container).toBeEmptyDOMElement()
  })

  it('shows one box per search language and warns about the search left out', () => {
    const posts = [post(1, 'ana', { hashtags: ['ata', 'ia'] }), post(2, 'bia', { hashtags: ['Ata'] })]

    renderHashtags({ posts, searches: [search(19, posts), search(21, posts, 'pauta de reunião')] })

    expect(screen.getByRole('heading', { name: 'Hashtags mais usadas' })).toBeInTheDocument()
    expect(screen.getByText('nas legendas dos vídeos que aparecem nas buscas da categoria')).toBeInTheDocument()

    const portuguese = screen.getByRole('region', { name: 'Buscas em português' })
    const english = screen.getByRole('region', { name: 'Buscas em inglês' })

    expect(within(portuguese).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '#ata em 2 dos 2 vídeos com hashtag',
      '#ia em 1 dos 2 vídeos com hashtag',
    ])

    const absence = within(english).getByText('não coletado: nenhuma busca em inglês salva')

    expect(within(english).queryByRole('list')).not.toBeInTheDocument()

    expect(absence).toHaveClass('italic', 'text-attention')
    expect(screen.getByText('1 busca com termo diferente do roteiro fica fora destas contagens.')).toBeInTheDocument()
    expect(screen.getByText('O idioma da busca não prova o país de quem publicou.')).toBeInTheDocument()
  })
})

const NEW_ORDER = [
  'conteudo-busca',
  'conteudo-hashtags',
  'leitura',
  'temas',
  'comunicacao',
  'formatos',
  'anuncios',
  'conteudo-fora',
]

const NEW_LABELS = [
  'Busca da categoria',
  'Hashtags',
  'Vídeos por dentro',
  'Leitura curta',
  'Temas',
  'Comunicação',
  'Formatos e resultado',
  'Anúncios',
  'Lido fora do TikTok',
]

function describedVideo(id: string, group = TiktokVideoGroup.WORK): TiktokDescribedVideo {
  const [video] = makeTiktokRoundData().content.describedVideos

  return { ...video, id, group, banned: null }
}

function renderChapter(content: Partial<TiktokRoundData['content']> = {}, data: Partial<TiktokRoundData> = {}) {
  return renderTiktokRound(<ContentSection />, {
    data: {
      scriptVersion: 2,
      tiktokPages: makeTiktokPages(),
      content: { ...makeTiktokRoundData().content, ...content },
      ...data,
    },
  })
}

function readPartIds() {
  return [...document.querySelectorAll('[id]')].map((element) => element.id)
}

function readShortcuts() {
  const navigation = screen.getByRole('navigation', { name: /^Partes/ })

  return within(navigation).getAllByRole('button').map((button) => button.textContent)
}

function readSummary() {
  return document.querySelector('#conteudo-fora summary')?.textContent
}

describe('TikTok content chapter with saved pages', () => {
  it('orders the parts and the shortcuts from the search to what was read outside', () => {
    renderChapter()

    expect(screen.getByText('o que aparece na busca e o que há dentro dos vídeos')).toBeInTheDocument()
    expect(readPartIds().filter((id) => NEW_ORDER.includes(id))).toEqual(NEW_ORDER)
    expect(readShortcuts()).toEqual(NEW_LABELS)

    const background = document.getElementById('conteudo-fora') as HTMLElement

    for (const id of ['conteudo-videos', 'conteudo-vetados', 'conteudo-estudos']) {
      expect(background).toContainElement(document.getElementById(id))
    }
  })

  it('keeps what was read outside TikTok closed until its shortcut is used', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    renderChapter()

    const background = document.getElementById('conteudo-fora') as HTMLDetailsElement

    expect(background).not.toHaveAttribute('open')

    await userEvent.click(screen.getByRole('button', { name: 'Lido fora do TikTok' }))

    expect(background).toHaveAttribute('open')
  })

  it('sums up described videos, banned ones apart, and studies', () => {
    const [study] = makeTiktokRoundData().content.studies

    renderChapter({
      describedVideos: [
        describedVideo('a'),
        describedVideo('b'),
        describedVideo('c', TiktokVideoGroup.BANNED),
      ],
      studies: [study],
    })

    expect(readSummary()).toBe('Lido fora do TikTok: 2 vídeos descritos, 1 vetado e 1 estudo, sem formato vencedor')
  })

  it('does not claim there is no winning format without studies', () => {
    renderChapter({
      describedVideos: [
        describedVideo('a'),
        describedVideo('b', TiktokVideoGroup.BANNED),
        describedVideo('c', TiktokVideoGroup.BANNED),
      ],
      studies: [],
    })

    expect(readSummary()).toBe('Lido fora do TikTok: 1 vídeo descrito, 2 vetados e nenhum estudo achado')
  })

  it('says no described video was found when only the studies were read', () => {
    const [study] = makeTiktokRoundData().content.studies

    renderChapter({ describedVideos: [], studies: [study] })

    expect(readSummary()).toBe(
      'Lido fora do TikTok: nenhum vídeo descrito achado e 1 estudo, sem formato vencedor',
    )
  })

  it.each([
    [false, 'Lido fora do TikTok: não coletado: nenhuma página aberta'],
    [true, 'Lido fora do TikTok: não achado nas páginas abertas'],
  ])('shows no zero when nothing was read outside and a page was opened: %s', (opened, summary) => {
    const { web } = makeTiktokRoundData()
    const pages = web.pages.map((page) => ({ ...page, opened }))

    renderChapter({ describedVideos: [], studies: [] }, { web: { ...web, pages } })

    expect(readSummary()).toBe(summary)
  })

  it('places the studies at the end of the chapter in the formats warning', () => {
    renderChapter()

    expect(
      screen.getByText(
        'Nem a leitura abaixo nem os estudos publicados, no fim do capítulo, provam qual formato é melhor para o seu produto. Elas medem coisas diferentes e não se somam.',
      ),
    ).toBeInTheDocument()
  })

  it('hides the trending hashtags the new script does not collect', () => {
    renderChapter({ hashtags: { brazil: [], abroad: [] } })

    expect(screen.queryByRole('region', { name: 'Hashtags em alta: Brasil' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Hashtags em alta' })).not.toBeInTheDocument()
  })

  it('does not call hashtags invented when the chapter shows none', () => {
    const ads = [makeTiktokAd({ evidence: makeTiktokAnnotationEvidence({ example: true }) })]

    renderChapter({ ads, hashtags: { brazil: [], abroad: [] } })

    expect(document.getElementById('temas')).toHaveTextContent('temas, contagens e buscas inventados')
    expect(document.getElementById('temas')).not.toHaveTextContent('hashtags inventados')
  })

  it('keeps the trending hashtags when the round has any', () => {
    const { evidence } = describedVideo('a')

    renderChapter({ hashtags: { brazil: [], abroad: [{ tag: '#notes', note: 'em alta', evidence }] } })

    expect(screen.getByRole('region', { name: 'Hashtags em alta: Exterior' })).toHaveTextContent('#notes')
    expect(screen.getByRole('region', { name: 'Hashtags em alta: Brasil' })).toBeInTheDocument()
  })

  it('leaves a round without version as it was', () => {
    renderChapter({ hashtags: { brazil: [], abroad: [] } }, { scriptVersion: undefined, tiktokPages: undefined })

    expect(screen.queryByText('o que aparece na busca e o que há dentro dos vídeos')).not.toBeInTheDocument()
    expect(readShortcuts()).toEqual([
      'Vídeos reais',
      'Vídeos vetados',
      'Estudos',
      'Leitura curta',
      'Temas',
      'Comunicação',
      'Formatos e resultado',
      'Anúncios e vídeos',
    ])
    expect(readPartIds()).not.toContain('conteudo-busca')
    expect(readPartIds()).not.toContain('conteudo-hashtags')
    expect(readPartIds()).not.toContain('conteudo-fora')
    expect(readPartIds().indexOf('conteudo-estudos')).toBeLessThan(readPartIds().indexOf('leitura'))
    expect(screen.getByRole('region', { name: 'Hashtags em alta: Brasil' })).toBeInTheDocument()
    expect(screen.getByText(/os estudos publicados acima provam/)).toBeInTheDocument()
  })
})
