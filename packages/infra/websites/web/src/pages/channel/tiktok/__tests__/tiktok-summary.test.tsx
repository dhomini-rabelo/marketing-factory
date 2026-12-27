import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CompetitorRole, type Competitor } from '@/api/models/competitor'
import {
  TiktokAccountConfirmation,
  TiktokBrandMentionAnswer,
  TiktokQueryStatus,
  type TiktokPagesStudy,
  type TiktokPost,
  type TiktokRoundData,
} from '@/api/models/tiktok-round-data'
import { makeMeasuredPages } from '@/pages/channel/tiktok/__tests__/measured-pages'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import {
  makeTiktokAnnotationEvidence,
  makeTiktokPost,
  makeTiktokRoundData,
  makeTiktokVideoSearch,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { SummarySection } from '@/pages/channel/tiktok/components/chapters/summary/summary-section'

function makeData(overrides: Partial<TiktokRoundData> = {}): Partial<TiktokRoundData> {
  const data = makeTiktokRoundData()
  const [conclusion] = data.summary.conclusions

  return {
    summary: {
      opening: null,
      conclusions: [{ ...conclusion, text: 'people forget the next step' }],
      explanation: 'only one conclusion holds',
    },
    ...overrides,
  }
}

function makeCompetitor(name: string): Competitor {
  return {
    id: name,
    name,
    role: CompetitorRole.MAIN,
    marketFocus: 'US',
    services: 'meeting notes',
    features: 'recording',
    audience: 'remote teams',
    rationale: 'sells the same thing',
    url: null,
    incorrect: false,
    qualifiedAt: '2026-12-01T00:00:00.000Z',
  }
}

describe('summary chapter', () => {
  it('lists each conclusion with market and certainty and opens its evidences', async () => {
    const data = makeData()
    const statement = data.summary?.conclusions[0].evidences[0].origin === 'web' && data.summary.conclusions[0].evidences[0].statement
    renderTiktokRound(<SummarySection />, { data })

    const conclusion = screen.getByText('people forget the next step').closest('li') as HTMLElement
    expect(conclusion).toHaveTextContent('Brasil')
    expect(conclusion).toHaveTextContent('certeza média')
    expect(within(conclusion).getByRole('button', { name: 'Mercado' })).toBeInTheDocument()
    expect(screen.queryByText(statement as string)).not.toBeInTheDocument()

    await userEvent.click(within(conclusion).getByRole('button', { name: /2 evidências/ }))

    expect(screen.getByText(statement as string)).toBeInTheDocument()
    expect(screen.getByText('only one conclusion holds')).toBeInTheDocument()
  })

  it('keeps the chapter and explains when there is no conclusion', () => {
    renderTiktokRound(<SummarySection />, {
      data: { summary: { opening: null, conclusions: [], explanation: 'not enough evidence' } },
    })

    expect(screen.getByText('não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByText('not enough evidence')).toBeInTheDocument()
  })

  it('tells how much was read on the web and why the rest was not', () => {
    const { web } = makeTiktokRoundData()
    const notSearched = [
      { item: 'forums', reason: 'limite atingido' },
      { item: 'review page', reason: 'o site bloqueou' },
      { item: 'price page', reason: 'não achado nas páginas abertas' },
    ]
    renderTiktokRound(<SummarySection />, { data: makeData({ web: { ...web, notSearched } }) })

    const reading = screen.getByRole('region', { name: 'O que foi lido na web' })
    expect(reading).toHaveTextContent('4 páginas lidas e 1 busca na web')
    expect(reading).toHaveTextContent('forums: não pesquisado: limite atingido')
    expect(reading).toHaveTextContent('review page: o site bloqueou')
    expect(reading).toHaveTextContent('price page: não achado nas páginas abertas')
    expect(reading).not.toHaveTextContent('não coletado:')
  })

  it('does not say nothing was left out when no page was read', () => {
    const { web } = makeTiktokRoundData()
    renderTiktokRound(<SummarySection />, { data: makeData({ web: { ...web, pages: [], notSearched: [] } }) })

    const reading = screen.getByRole('region', { name: 'O que foi lido na web' })
    expect(reading).toHaveTextContent('não coletado: nenhuma página aberta')
    expect(reading).not.toHaveTextContent('nada ficou sem coletar')
  })

  it('counts apart the pages that did not open', () => {
    const { web } = makeTiktokRoundData()
    const pages = [
      { url: 'https://example.com/read', competitor: null, opened: true },
      { url: 'https://example.com/blocked', competitor: null, opened: false },
    ]
    renderTiktokRound(<SummarySection />, { data: makeData({ web: { ...web, pages, searches: [] } }) })

    expect(screen.getByRole('region', { name: 'O que foi lido na web' })).toHaveTextContent(
      '1 página lida, 1 não abriu e 0 buscas na web',
    )
  })

  it('shows the queries done per block and lists what is missing', () => {
    const queries = [
      { number: 1, status: TiktokQueryStatus.DONE, reason: null },
      { number: 2, status: TiktokQueryStatus.NOT_SEEN, reason: 'the tool did not open' },
    ]
    renderTiktokRound(<SummarySection />, {
      data: makeData({ queries, notCollected: [{ item: 'Formato: carrossel', reason: 'not shown' }] }),
    })

    const coverage = screen.getByRole('region', { name: 'Quanto foi coletado' })
    expect(coverage).toHaveTextContent('1 de 33consultas feitas')
    expect(coverage).toHaveTextContent('Formato: carrossel: not shown')
    expect(coverage).toHaveTextContent('Consulta 2: the tool did not open')
    expect(coverage).not.toHaveTextContent('não coletado:')
    expect(coverage).toHaveTextContent('Consultas que faltam: 3, 4, 5')
  })

  it.each([
    {
      scriptVersion: 2 as const,
      total: 51,
      ownBlock: 'Perfis das marcas',
      lastBlock: 'Anúncios da tl;dv',
      otherBlock: 'TikTok One',
    },
    {
      scriptVersion: undefined,
      total: 33,
      ownBlock: 'TikTok One',
      lastBlock: 'Creator Search Insights',
      otherBlock: 'Perfis das marcas',
    },
  ])(
    'counts a partial round out of the $total queries of its own script',
    ({ scriptVersion, total, ownBlock, lastBlock, otherBlock }) => {
      const queries = Array.from({ length: 20 }, (_, offset) => ({
        number: offset + 1,
        status: TiktokQueryStatus.DONE,
        reason: null,
      }))
      const missing = Array.from({ length: total - 20 }, (_, offset) => offset + 21)
      renderTiktokRound(<SummarySection />, { data: makeData({ scriptVersion, queries }) })

      const coverage = screen.getByRole('region', { name: 'Quanto foi coletado' })
      expect(coverage).toHaveTextContent(`20 de ${total}consultas feitas`)
      expect(coverage).toHaveTextContent(ownBlock)
      expect(coverage).toHaveTextContent(lastBlock)
      expect(coverage).not.toHaveTextContent(otherBlock)
      expect(within(coverage).getByText('Consultas que faltam:').closest('p')).toHaveTextContent(
        `Consultas que faltam: ${missing.join(', ')}`,
        { normalizeWhitespace: true },
      )
    },
  )

  it('takes the reader from the shortcuts to each part of the chapter', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    renderTiktokRound(<SummarySection />, { data: makeData() })

    await userEvent.click(screen.getByRole('button', { name: 'Conclusões' }))
    await userEvent.click(screen.getByRole('button', { name: 'O que foi lido' }))

    expect(scrollIntoView.mock.contexts).toEqual([
      document.getElementById('conclusoes'),
      document.getElementById('coleta'),
    ])
  })

  it('warns that there are conclusions supported by an example', () => {
    const data = makeData()
    const [conclusion] = data.summary?.conclusions ?? []
    const evidences = [{ ...makeTiktokAnnotationEvidence({ example: true }), chapterId: conclusion.evidences[0].chapterId }]
    renderTiktokRound(<SummarySection />, {
      data: { ...data, summary: { opening: null, conclusions: [{ ...conclusion, evidences }], explanation: null } },
    })

    expect(screen.getByText('Há conclusões apoiadas em exemplo; abra as evidências.')).toBeInTheDocument()
  })

  it('has no example warning when every evidence is real', () => {
    renderTiktokRound(<SummarySection />, { data: makeData() })

    expect(screen.queryByText(/apoiadas em exemplo/)).not.toBeInTheDocument()
  })
})

function makeMeasuredData(study: TiktokPagesStudy = makeMeasuredPages()): Partial<TiktokRoundData> {
  return makeData({ scriptVersion: 2, tiktokPages: study })
}

function keepItems(items: number[]): TiktokPagesStudy {
  const study = makeMeasuredPages()

  return { ...study, profiles: study.profiles.filter((profile) => items.includes(profile.item)) }
}

function unconfirm(study: TiktokPagesStudy, item: number): TiktokPagesStudy {
  return {
    ...study,
    profiles: study.profiles.map((profile) =>
      profile.item === item
        ? { ...profile, confirmation: TiktokAccountConfirmation.UNCONFIRMED }
        : profile,
    ),
  }
}

type FoundInSearch = { brand: string; videos: TiktokPost[] }

function makeFoundVideo(sequence: number, account: string, brand: string): TiktokPost {
  return makeTiktokPost({
    videoId: makeVideoId('2026-12-01T12:00:00Z', sequence),
    account,
    seenIn: [7],
    brandMentions: [{ brand, about: TiktokBrandMentionAnswer.YES, reason: `Cita a ${brand}` }],
  })
}

function makeSearchedData(found: FoundInSearch[]): Partial<TiktokRoundData> {
  const study = makeMeasuredPages()

  return makeMeasuredData({
    ...study,
    posts: [...study.posts, ...found.flatMap(({ videos }) => videos)],
    searches: found.map(({ brand, videos }, position) =>
      makeTiktokVideoSearch({
        brand,
        term: brand,
        item: 7 + position,
        videoIds: videos.map((video) => video.videoId),
      }),
    ),
  })
}

function findRow(brand: string): HTMLElement {
  return screen.getByRole('rowheader', { name: new RegExp(`^${brand}`) }).closest('tr') as HTMLElement
}

function readCells(brand: string): (string | null)[] {
  return within(findRow(brand))
    .getAllByRole('cell')
    .map((cell) => cell.textContent)
}

describe('brands side by side in the summary', () => {
  it('shows one line per brand with its numbers and what was not collected', () => {
    const study = makeMeasuredPages()
    const [tldv, ...others] = study.profiles
    renderTiktokRound(<SummarySection />, {
      data: makeMeasuredData({ ...study, profiles: [{ ...tldv, followers: '12.3K' }, ...others] }),
    })

    const table = screen.getByRole('table', { name: 'As 6 marcas no TikTok' })
    expect(within(table).getAllByRole('rowheader')).toHaveLength(6)
    expect(findRow('tl;dv')).toHaveTextContent('@tldv.io')
    expect(readCells('tl;dv')).toEqual([
      '12.3K',
      '17/12/2026',
      '12',
      '24',
      '2',
      '2.970',
      'não coletado',
      '48 de 1.185 vídeos',
    ])
    expect(readCells('Otter')[0]).toBe('sem dado')
    expect(readCells('Otter')[6]).toBe('não coletado')
  })

  it('counts the videos of others found for each brand and the accounts that posted them', () => {
    renderTiktokRound(<SummarySection />, {
      data: makeSearchedData([
        {
          brand: 'tl;dv',
          videos: [
            makeFoundVideo(1, 'ana.cria', 'tl;dv'),
            makeFoundVideo(2, 'ana.cria', 'tl;dv'),
            makeFoundVideo(3, 'bruno.cria', 'tl;dv'),
            makeFoundVideo(4, 'tldv.io', 'tl;dv'),
          ],
        },
        { brand: 'Fathom', videos: [makeFoundVideo(5, 'ana.cria', 'Fathom')] },
      ]),
    })

    expect(readCells('tl;dv')[6]).toBe('pelo menos 3de 2 contas')
    expect(readCells('Fathom')[1]).toBe('pelo menos 1de 1 conta')
  })

  it('tells apart a brand found by other searches, one without videos and one not searched', () => {
    renderTiktokRound(<SummarySection />, {
      data: makeSearchedData([
        { brand: 'Otter', videos: [makeFoundVideo(1, 'ana.cria', 'Tactiq')] },
      ]),
    })

    expect(readCells('Tactiq')[6]).toBe('pelo menos 1de 1 contaachados nas buscas de outras marcas')
    expect(readCells('Otter')[6]).toBe('nenhum achado')
    expect(readCells('Fireflies')[6]).toBe('não coletado')
  })

  it('explains the videos of others only when a brand was searched', () => {
    const note =
      'Vídeos de terceiros são os publicados por outras pessoas sobre a marca, achados nas buscas salvas. O número soma Brasil, exterior e país não confirmado, que aparecem separados em Criadores.'
    const { unmount } = renderTiktokRound(<SummarySection />, { data: makeMeasuredData() })

    expect(document.getElementById('resumo-marcas')).not.toHaveTextContent(note)

    unmount()
    renderTiktokRound(<SummarySection />, {
      data: makeSearchedData([{ brand: 'Otter', videos: [] }]),
    })

    expect(document.getElementById('resumo-marcas')).toHaveTextContent(note)
  })

  it('says how many brands posted almost every week and what the sample covers', () => {
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData() })

    const part = document.getElementById('resumo-marcas') as HTMLElement
    expect(within(part).getByRole('heading', { name: 'As 6 marcas lado a lado' })).toBeInTheDocument()
    expect(part).toHaveTextContent(
      'Das 5 marcas com o período lido, só a tl;dv postou em quase toda semana (10 ou mais das últimas 12).',
    )
    expect(part).toHaveTextContent('Mediana é o vídeo do meio')
    expect(part).toHaveTextContent(
      'lido em 24/12/2026 · só os vídeos que a página carregou (coluna “Amostra lida”). Zero posts quer dizer zero nessa amostra. As contagens param na véspera da leitura. 28 dias: de 26/11/2026 a 23/12/2026. 84 dias: de 01/10/2026 a 23/12/2026.',
    )
  })

  it('leaves the date and period out of the lines when every page was read on the same day', () => {
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData() })

    expect(screen.getByRole('table', { name: 'As 6 marcas no TikTok' })).not.toHaveTextContent(
      /lida em|(28|84) dias: de/,
    )
  })

  it('writes on each line when the page was read and the period counted when the days differ', () => {
    const study = makeMeasuredPages()
    const pages = study.pages.map((page) =>
      page.item === 1 ? { ...page, readAt: '2026-12-27T10:00:00-03:00' } : page,
    )
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData({ ...study, pages }) })

    expect(readCells('tl;dv')[7]).toBe(
      '48 de 1.185 vídeoslida em 27/12/202628 dias: de 29/11/2026 a 26/12/202684 dias: de 04/10/2026 a 26/12/2026',
    )
    expect(readCells('Otter')[7]).toMatch(
      /lida em 24\/12\/202628 dias: de 26\/11\/2026 a 23\/12\/202684 dias: de 01\/10\/2026 a 23\/12\/2026$/,
    )
    expect(readCells('Fathom')[2]).toBe('nenhum vídeo')
    const part = document.getElementById('resumo-marcas') as HTMLElement
    expect(part).toHaveTextContent('lido entre 24/12/2026 e 27/12/2026')
    expect(part).not.toHaveTextContent('As contagens param na véspera da leitura. 28 dias')
  })

  it.each([
    {
      sentenceOf: 'the only steady brand',
      study: unconfirm(makeMeasuredPages(), 1),
      sentence: /só a tl;dv \(conta não confirmada\) postou em quase toda semana \(10 ou mais das últimas 12\)\./,
    },
    {
      sentenceOf: 'the only brand read',
      study: keepItems([3, 6]),
      sentence: /^A MeetGeek \(conta não confirmada\) postou em 0 das últimas 12 semanas\./,
    },
  ])('warns next to an unconfirmed name in the sentence of $sentenceOf', ({ study, sentence }) => {
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData(study) })

    expect(screen.getByText(sentence)).toBeInTheDocument()
  })

  it('says under the median how many videos it comes from when some have no views', () => {
    const study = keepItems([1, 2])
    const tldvPosts = study.posts.filter((post) => post.account === 'tldv.io').slice(0, 3)
    const posts = tldvPosts.map((post, index) => ({ ...post, views: index === 0 ? '9000' : '' }))
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData({ ...study, posts }) })

    expect(readCells('tl;dv')[5]).toBe('9.000sobre 1 vídeo')
    expect(readCells('tl;dv')[7]).toBe('3 de 1.185 vídeos')
    expect(readCells('Otter')[5]).toBe('sem dado')
  })

  it('warns above the table that brands may be missing when the competitors did not load', () => {
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData(), hasCompetitorsError: true })

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Não foi possível carregar os concorrentes do projeto.')
    expect(alert.compareDocumentPosition(screen.getByRole('table', { name: 'As 6 marcas no TikTok' }))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
  })

  it('has no load warning when the competitors arrived', () => {
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData() })

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('tells where a missing account was searched', () => {
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData() })

    expect(readCells('Fathom')).toEqual([
      'conta não encontrada: não há dado de postagens. Procurado em: busca do TikTok e site da marca',
      'não coletado',
      'nenhum vídeo',
    ])
  })

  it('lists a competitor whose profile was not saved', () => {
    renderTiktokRound(<SummarySection />, {
      data: makeMeasuredData(),
      competitors: [makeCompetitor('Avoma')],
    })

    expect(readCells('Avoma')[0]).toBe('não coletado: perfil não salvo')
  })

  it('keeps the numbers of an unconfirmed account next to the warning', () => {
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData() })

    expect(findRow('MeetGeek')).toHaveTextContent('conta não confirmada')
    expect(readCells('MeetGeek')).toHaveLength(8)
    expect(findRow('tl;dv')).not.toHaveTextContent('conta não confirmada')
  })

  it('shows only the number in 84 days and how long it stopped under the last post', () => {
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData() })

    const cells = readCells('Fireflies')
    expect(cells[1]).toBe('07/03/2024parada há 1.021 dias')
    expect(cells[3]).toBe('0')
    expect(findRow('tl;dv')).not.toHaveTextContent('parada há')
  })

  it('separates thousands of the followers written only with digits', () => {
    const study = makeMeasuredPages()
    const [tldv, ...others] = study.profiles
    renderTiktokRound(<SummarySection />, {
      data: makeMeasuredData({ ...study, profiles: [{ ...tldv, followers: '149899' }, ...others] }),
    })

    expect(readCells('tl;dv')[0]).toBe('149.899')
  })

  it('writes since when it was read instead of the number the load does not reach', () => {
    const study = keepItems([1])
    const loaded = study.posts.filter((post) => post.account === 'tldv.io').slice(0, 15)
    renderTiktokRound(<SummarySection />, {
      data: makeMeasuredData({ ...study, posts: loaded }),
    })

    const cells = readCells('tl;dv')
    expect(cells[2]).toBe('12')
    expect(cells[3]).toMatch(/^lido\u00a0desde \d{2}\/\d{2}$/)
    expect(cells[4]).toBe('sem número')
    expect(screen.getByText('Nenhuma marca teve as últimas 12 semanas lidas.')).toBeInTheDocument()
  })

  it('gives the period columns room to write since when in two lines', () => {
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData() })

    const table = screen.getByRole('table', { name: /marcas no TikTok/ })
    const widths = [...table.querySelectorAll('col')].map((column) => column.style.width)

    expect(widths.slice(3, 5)).toEqual(['76px', '76px'])
  })

  it('tells apart a profile without videos and one with only pinned videos read', () => {
    const study = keepItems([1, 2])
    const [tldv, otter] = study.profiles
    const posts = study.posts
      .filter((post) => post.account === 'otter.ai')
      .slice(0, 2)
      .map((post) => ({ ...post, pinned: true }))
    renderTiktokRound(<SummarySection />, {
      data: makeMeasuredData({ ...study, profiles: [{ ...tldv, videoTotal: 0 }, otter], posts }),
    })

    expect(readCells('tl;dv')[1]).toBe('nenhum vídeo no perfil')
    expect(readCells('tl;dv')[7]).toBe('nenhum vídeo')
    expect(readCells('Otter')[1]).toBe('só vídeos fixados lidos')
  })

  it.each([
    {
      items: [1, 2],
      base: 'every brand read and only one steady',
      sentence: 'Das 2 marcas, só a tl;dv postou em quase toda semana (10 ou mais das últimas 12).',
    },
    {
      items: [3, 5],
      base: 'no steady brand',
      sentence: 'Das 2 marcas, nenhuma postou em quase toda semana (10 ou mais das últimas 12).',
    },
    {
      items: [5, 6],
      base: 'a single brand read',
      sentence: 'A Fireflies postou em 0 das últimas 12 semanas. É a única com o período lido.',
    },
  ])('writes the finding with $base', ({ items, sentence }) => {
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData(keepItems(items)) })

    expect(screen.getByText(sentence)).toBeInTheDocument()
  })

  it('names every steady brand when there is more than one', () => {
    const study = keepItems([1, 4])
    const copied = study.posts
      .filter((post) => post.account === 'tldv.io')
      .map((post) => ({ ...post, account: 'tactiq', seenIn: [4], viewsItem: 4 }))
    renderTiktokRound(<SummarySection />, {
      data: makeMeasuredData({ ...study, posts: [...study.posts, ...copied] }),
    })

    expect(
      screen.getByText(
        'Das 2 marcas, tl;dv e Tactiq postaram em quase toda semana (10 ou mais das últimas 12).',
      ),
    ).toBeInTheDocument()
  })

  it('warns next to each unconfirmed name in a list of steady brands', () => {
    const study = unconfirm(keepItems([1, 4]), 4)
    const copied = study.posts
      .filter((post) => post.account === 'tldv.io')
      .map((post) => ({ ...post, account: 'tactiq', seenIn: [4], viewsItem: 4 }))
    renderTiktokRound(<SummarySection />, {
      data: makeMeasuredData({ ...study, posts: [...study.posts, ...copied] }),
    })

    expect(
      screen.getByText(
        'Das 2 marcas, tl;dv e Tactiq (conta não confirmada) postaram em quase toda semana (10 ou mais das últimas 12).',
      ),
    ).toBeInTheDocument()
  })

  it('writes in the singular when there is one brand', () => {
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData(keepItems([6])) })

    expect(screen.getByRole('heading', { name: 'A marca no TikTok' })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'A marca no TikTok' })).toBeInTheDocument()
  })

  it('says no brand profile was saved', () => {
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData(keepItems([])) })

    expect(screen.getByRole('heading', { name: 'As marcas lado a lado' })).toBeInTheDocument()
    expect(screen.getByText('não coletado: nenhum perfil de marca salvo')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('puts the table before the conclusions and a shortcut to it first', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    renderTiktokRound(<SummarySection />, { data: makeMeasuredData() })

    const table = screen.getByRole('table', { name: 'As 6 marcas no TikTok' })
    const conclusion = screen.getByText('people forget the next step')
    expect(table.compareDocumentPosition(conclusion)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    const [first] = within(screen.getByRole('navigation', { name: 'Partes do resumo' })).getAllByRole('button')
    expect(first).toHaveTextContent('Marcas lado a lado')

    await userEvent.click(first)

    expect(scrollIntoView.mock.contexts).toEqual([document.getElementById('resumo-marcas')])
    expect(screen.getByText('o que os concorrentes publicam no TikTok')).toBeInTheDocument()
  })

  it('has no table nor shortcut in a round without script version', () => {
    renderTiktokRound(<SummarySection />, {
      data: makeData({ tiktokPages: makeMeasuredPages() }),
      competitors: [makeCompetitor('Avoma')],
    })

    expect(screen.queryByRole('table', { name: /no TikTok/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Marcas lado a lado' })).not.toBeInTheDocument()
    expect(screen.queryByText('o que os concorrentes publicam no TikTok')).not.toBeInTheDocument()
  })

  it('warns under the conclusion that cites an unconfirmed account', () => {
    const data = makeData()
    const [conclusion] = data.summary?.conclusions ?? []
    const citing = (id: string, text: string, queryNumber: number) => ({
      ...conclusion,
      id,
      text,
      evidences: [
        { ...makeTiktokAnnotationEvidence({ queryNumber }), chapterId: conclusion.evidences[0].chapterId },
      ],
    })
    renderTiktokRound(<SummarySection />, {
      data: {
        ...makeMeasuredData(),
        summary: {
          opening: null,
          conclusions: [citing('a', 'cites meetgeek', 3), citing('b', 'cites tldv', 1)],
          explanation: null,
        },
      },
    })

    const warning = 'cita MeetGeek (@meetgeek) · conta não confirmada'
    expect(screen.getByText('cites meetgeek').closest('li')).toHaveTextContent(warning)
    expect(screen.getByText('cites tldv').closest('li')).not.toHaveTextContent('conta não confirmada')
  })
})
