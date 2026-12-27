import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  TiktokQueryStatus,
  TiktokStatementKind,
  type TiktokPagesStudy,
  type TiktokPost,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import {
  makeTiktokInsideVideo,
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokSavedPage,
  makeTiktokVideoSearch,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { ContentSearch } from '@/pages/channel/tiktok/components/chapters/content/content-search'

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
    expect(readCells(empty)).toEqual(['pauta de reunião', 'sem dado', ...Array(3).fill('nenhum vídeo achado')])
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
