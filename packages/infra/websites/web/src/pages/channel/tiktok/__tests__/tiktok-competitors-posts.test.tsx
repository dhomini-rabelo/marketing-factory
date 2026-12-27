import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CompetitorRole, type Competitor } from '@/api/models/competitor'
import {
  TiktokAccountConfirmation,
  TiktokBrandStatus,
  TiktokPostKind,
  TiktokStatementKind,
  type TiktokPagesStudy,
  type TiktokPost,
  type TiktokProfile,
} from '@/api/models/tiktok-round-data'
import { makeMeasuredPages } from '@/pages/channel/tiktok/__tests__/measured-pages'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import {
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokRoundData,
  makeTiktokSavedPage,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { CompetitorsSection } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-section'

const PART_TITLE = 'Quem posta, semana a semana'
const SHORTCUT = 'Semana a semana'

function makeCompetitor(name: string): Competitor {
  return {
    id: name,
    name,
    role: CompetitorRole.MAIN,
    marketFocus: '',
    services: '',
    features: '',
    audience: '',
    rationale: '',
    url: null,
    incorrect: false,
    qualifiedAt: '2026-12-01T00:00:00.000Z',
  }
}

function makePagesOf(...brands: string[]): TiktokPagesStudy {
  const { profiles } = makeMeasuredPages()

  return makeMeasuredPages({
    profiles: profiles.filter(
      (profile) => 'brand' in profile.owner && brands.includes(profile.owner.brand),
    ),
  })
}

function renderChapter(tiktokPages = makeMeasuredPages(), competitors: Competitor[] = []) {
  return renderTiktokRound(<CompetitorsSection />, {
    data: { scriptVersion: 2, tiktokPages },
    competitors,
  })
}

function findBrandLine(brand: string) {
  const timeline = screen.getByRole('list', { name: 'Vídeos por semana' })

  return within(timeline).getByText(brand).closest('li') as HTMLElement
}

const WEEK_LABEL = /^Semana de /

function listWeekBars(brand: string) {
  return within(findBrandLine(brand)).getAllByRole('img', { name: WEEK_LABEL })
}

function listBarHeights(brand: string) {
  return listWeekBars(brand).map((week) => (week.firstElementChild as HTMLElement).style.height)
}

describe('competitors posts week by week', () => {
  it('says who posted the most in the last 12 weeks and draws every brand on the same scale', () => {
    renderChapter()

    expect(
      screen.getByText(
        'Nas últimas 12 semanas a tl;dv postou 24 vídeos. As outras 4 contas lidas no período somam 3.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: PART_TITLE })).toBeInTheDocument()
    expect(screen.getByText(SHORTCUT)).toBeInTheDocument()
    expect(screen.getByText('o que postam, com que frequência e o que mais é visto')).toBeInTheDocument()
    expect(screen.getByText(/a barra mais alta vale 7 vídeos\./)).toBeInTheDocument()
    expect(findBrandLine('tl;dv')).toHaveTextContent('47 vídeosem 23 semanas')
    expect(findBrandLine('Otter')).toHaveTextContent('3 vídeosem 52 semanas')
    expect(listBarHeights('tl;dv')).toContain('100%')
    expect(new Set(listBarHeights('Otter'))).toEqual(
      new Set(['0%', `${(1 / 7) * 100}%`, `${(2 / 7) * 100}%`]),
    )
    expect(screen.getByText('há 52 semanas')).toBeInTheDocument()
    expect(screen.getByText('véspera da leitura')).toBeInTheDocument()
    expect(screen.getByText(/só os vídeos carregados\./)).toBeInTheDocument()
  })

  it('marks as not loaded only the brand whose videos did not reach a year back', () => {
    renderChapter()

    expect(screen.getAllByText('não carregado')).toHaveLength(1)
    expect(within(findBrandLine('tl;dv')).getByText('não carregado')).toBeInTheDocument()
    expect(listWeekBars('tl;dv')).toHaveLength(23)
    expect(listWeekBars('Otter')).toHaveLength(52)
  })

  it('says which videos of a week loaded in part stay out of the total of the weeks', () => {
    renderChapter()

    expect(
      screen.getByText(
        'Semana carregada só em parte não entra na soma. Fora dela: 1 vídeo de tl;dv.',
      ),
    ).toBeInTheDocument()
  })

  it('does not speak of a week loaded in part when every week of the profile was read', () => {
    renderPosts([makePost('2026-12-02T12:00:00-03:00')], { videoTotal: 1 })

    expect(screen.getByRole('list', { name: 'Vídeos por semana' })).toBeInTheDocument()
    expect(screen.queryByText(/Semana carregada só em parte/)).not.toBeInTheDocument()
  })

  it('names each week bar with its dates and its number of videos', () => {
    renderChapter()

    const weeks = listWeekBars('tl;dv')

    expect(weeks[0]).toHaveAccessibleName(/^Semana de 16\/07\/2026 a 22\/07\/2026: \d+ vídeos?$/)
    expect(weeks[22]).toHaveAccessibleName('Semana de 17/12/2026 a 23/12/2026: 1 vídeo')
    expect(weeks[22]).toHaveAttribute('title', 'Semana de 17/12/2026 a 23/12/2026: 1 vídeo')
  })

  it('says why a brand has no bars', () => {
    renderChapter(makeMeasuredPages(), [makeCompetitor('Ghost')])

    expect(within(findBrandLine('Fathom')).getByText('conta não encontrada')).toBeInTheDocument()
    expect(within(findBrandLine('Fathom')).queryByRole('img', { name: WEEK_LABEL })).not.toBeInTheDocument()
    expect(
      within(findBrandLine('Ghost')).getByText('não coletado: perfil não salvo'),
    ).toBeInTheDocument()
  })

  it('says a profile without videos has none instead of drawing empty weeks', () => {
    const { profiles } = makePagesOf('Otter')

    renderChapter(makeMeasuredPages({ profiles: [{ ...profiles[0], videoTotal: 0 }], posts: [] }))

    expect(within(findBrandLine('Otter')).getByText('nenhum vídeo no perfil')).toBeInTheDocument()
    expect(within(findBrandLine('Otter')).queryByRole('img', { name: WEEK_LABEL })).not.toBeInTheDocument()
  })

  it('warns beside the brand that the account was not confirmed', () => {
    renderChapter()

    expect(within(findBrandLine('MeetGeek')).getByText('conta não confirmada')).toBeInTheDocument()
    expect(within(findBrandLine('tl;dv')).queryByText('conta não confirmada')).not.toBeInTheDocument()
  })

  it.each([
    [
      ['tl;dv', 'Otter'],
      'Nas últimas 12 semanas a tl;dv postou 24 vídeos. A outra conta lida no período soma 3.',
    ],
    [['tl;dv', 'Fathom'], 'Nas últimas 12 semanas a tl;dv postou 24 vídeos.'],
    [['MeetGeek', 'Tactiq'], 'Nas últimas 12 semanas, nenhuma das 2 contas lidas no período postou.'],
    [['MeetGeek'], 'Nas últimas 12 semanas a MeetGeek (conta não confirmada) não postou.'],
  ])('writes the sentence for %j', (brands, sentence) => {
    renderChapter(makePagesOf(...brands))

    expect(screen.getByText(sentence)).toBeInTheDocument()
  })

  it('warns beside the name of the leader of the period when its account was not confirmed', () => {
    const { profiles, posts } = makePagesOf('tl;dv')

    renderChapter(
      makeMeasuredPages({
        profiles: [{ ...profiles[0], confirmation: TiktokAccountConfirmation.UNCONFIRMED }],
        posts,
      }),
    )

    expect(
      screen.getByText('Nas últimas 12 semanas a tl;dv (conta não confirmada) postou 24 vídeos.'),
    ).toBeInTheDocument()
  })

  it('claims no count and no scale when the period of no account was read', () => {
    const { profiles, posts } = makePagesOf('tl;dv')

    renderChapter(
      makeMeasuredPages({ profiles, posts: posts.map((post) => ({ ...post, pinned: true })) }),
    )

    expect(screen.queryByText(/Nas últimas 12 semanas/)).not.toBeInTheDocument()
    expect(screen.getByText('Cada barra é uma semana.')).toBeInTheDocument()
    expect(within(findBrandLine('tl;dv')).getByText('não carregado')).toBeInTheDocument()
    expect(within(findBrandLine('tl;dv')).queryByText(/\d vídeos?$/)).not.toBeInTheDocument()
  })

  it('says that no brand profile was saved when there is no brand to draw', () => {
    renderChapter(makeMeasuredPages({ profiles: [] }))

    expect(screen.getByText('não coletado: nenhum perfil de marca salvo')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Vídeos por semana' })).not.toBeInTheDocument()
  })

  it('shows neither the part nor the shortcut on a round without script version', () => {
    renderTiktokRound(<CompetitorsSection />, { data: { tiktokPages: makeMeasuredPages() } })

    expect(screen.queryByRole('heading', { name: PART_TITLE })).not.toBeInTheDocument()
    expect(screen.queryByText(SHORTCUT)).not.toBeInTheDocument()
    expect(
      screen.getByText(
        'o que fazem no TikTok, o que dizem nos próprios sites e o que os clientes reclamam',
      ),
    ).toBeInTheDocument()
  })
})

function makeTiktokEntry(brand: string, status: TiktokBrandStatus) {
  return {
    brand,
    status,
    address: '@brand',
    whatItDoes: 'posts demos',
    numbers: null,
    declaredBy: null,
    searchedIn: 'brand.com',
    evidences: [],
  }
}

function renderSituations(
  entries: ReturnType<typeof makeTiktokEntry>[],
  scriptVersion?: 2,
  listed: Competitor[] = [],
) {
  const { competitors } = makeTiktokRoundData()

  return renderTiktokRound(<CompetitorsSection />, {
    data: {
      scriptVersion,
      tiktokPages: makeMeasuredPages(),
      competitors: { ...competitors, onTikTok: entries },
    },
    competitors: listed,
  })
}

function findTiktokRow(brand: string) {
  const table = screen.getByRole('table', { name: 'Concorrentes no TikTok' })

  return within(table).getByText(brand).closest('tr') as HTMLElement
}

describe('competitors situation on TikTok beside a read profile', () => {
  it('says the situation is the one of the web on a brand whose profile was read', () => {
    renderSituations(
      [
        makeTiktokEntry('Otter', TiktokBrandStatus.ONLY_JOB_OPENING),
        makeTiktokEntry('MeetGeek', TiktokBrandStatus.NOT_FOUND),
        makeTiktokEntry('tl;dv', TiktokBrandStatus.PUBLISHED_CASE),
      ],
      2,
      [makeCompetitor('Fireflies')],
    )

    expect(within(findTiktokRow('Otter')).getByText('só vaga na web')).toBeInTheDocument()
    expect(within(findTiktokRow('MeetGeek')).getByText('não achado na web')).toBeInTheDocument()
    expect(within(findTiktokRow('Fireflies')).getByText('não coletado na web')).toBeInTheDocument()
    expect(within(findTiktokRow('tl;dv')).getByText('caso publicado')).toBeInTheDocument()
  })

  it('keeps the situation as it was on a brand without a read profile', () => {
    renderSituations(
      [
        makeTiktokEntry('Fathom', TiktokBrandStatus.ONLY_JOB_OPENING),
        makeTiktokEntry('Ghost', TiktokBrandStatus.ONLY_JOB_OPENING),
      ],
      2,
    )

    expect(within(findTiktokRow('Fathom')).getByText('só vaga')).toBeInTheDocument()
    expect(within(findTiktokRow('Ghost')).getByText('só vaga')).toBeInTheDocument()
  })

  it('keeps the situation as it was on a round without script version', () => {
    renderSituations([makeTiktokEntry('Otter', TiktokBrandStatus.ONLY_JOB_OPENING)])

    expect(within(findTiktokRow('Otter')).getByText('só vaga')).toBeInTheDocument()
    expect(screen.queryByText(/na web$/)).not.toBeInTheDocument()
  })
})

const BRAND_PART_TITLE = 'Marca por marca'
const LIST_TITLE = 'Os mais recentes'

async function chooseBrand(brand: string) {
  const group = screen.getByRole('group', { name: 'Escolher a marca' })

  await userEvent.click(within(group).getByRole('button', { name: brand }))
}

function findTile(label: string) {
  return screen.getByText(label, { selector: 'dt' }).closest('div') as HTMLElement
}

function listShownPosts() {
  return within(screen.getByRole('list', { name: LIST_TITLE })).getAllByRole('listitem')
}

function makePost(publishedAt: string, overrides: Partial<TiktokPost> = {}): TiktokPost {
  return makeTiktokPost({
    videoId: makeVideoId(publishedAt),
    seenIn: [1],
    views: '1500',
    viewsItem: 1,
    ...overrides,
  })
}

function renderPosts(posts: TiktokPost[], profile: Partial<TiktokProfile> = {}) {
  return renderChapter(
    makeTiktokPages({
      pages: [makeTiktokSavedPage({ readAt: '2026-12-24T10:00:00-03:00' })],
      profiles: [makeTiktokProfile(profile)],
      posts,
    }),
  )
}

describe('competitors brand by brand', () => {
  it('opens on the first measured brand with its rhythm, periods and busiest weekday', () => {
    renderChapter()

    expect(screen.getByRole('heading', { name: BRAND_PART_TITLE })).toBeInTheDocument()
    expect(screen.getByText('escolha a marca')).toBeInTheDocument()
    expect(screen.getByText(BRAND_PART_TITLE, { selector: ':not(h3)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'tl;dv' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/48 de 1\.185 vídeos carregados de @tldv\.io/)).toBeInTheDocument()
    expect(
      screen.getByText(
        'tl;dv postou 24 vídeos nos últimos 84 dias, com post em 11 das 12 semanas.',
      ),
    ).toBeInTheDocument()
    expect(findTile('Em 28 dias')).toHaveTextContent('12 vídeos')
    expect(findTile('Em 28 dias')).toHaveTextContent('de 26/11/2026 a 23/12/2026')
    expect(findTile('Em 84 dias')).toHaveTextContent('24 vídeos')
    expect(findTile('Em 84 dias')).toHaveTextContent('de 01/10/2026 a 23/12/2026')
    expect(findTile('Por semana')).toHaveTextContent('2post em 11 de 12 semanas')
    expect(findTile('Último post')).toHaveTextContent('17/12/20266 dias completos sem post')
    expect(findTile('Maior pausa entre dois posts')).toHaveTextContent('20 diasaté 27/08/2026')
    expect(
      screen.getByText(
        'Nos vídeos lidos de 15/07/2026 a 17/12/2026, o dia mais usado é quinta-feira: 15 de 48 vídeos.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('list', { name: 'Vídeos de tl;dv por dia da semana' }),
    ).toHaveTextContent('9seg9ter5qua15qui10sex0sáb0dom')
  })

  it('shows a stopped brand with the warning of an unconfirmed account in every sentence', async () => {
    renderChapter()

    await chooseBrand('MeetGeek')

    expect(
      screen.getByText(
        'MeetGeek (conta não confirmada): 0 posts em 84 dias, último em 28/05, parada há 209 dias.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText(/vídeos carregados de @meetgeek/)).toHaveTextContent(
      '· conta não confirmada',
    )
  })

  it('says where a brand without an account was searched for', async () => {
    renderChapter()

    await chooseBrand('Fathom')

    expect(screen.getByText('conta não encontrada', { selector: 'p' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'A conta da Fathom no TikTok não foi encontrada, então não há postagens para mostrar. Isso não quer dizer que a marca não poste.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Procurado em: busca do TikTok, site da marca')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: LIST_TITLE })).not.toBeInTheDocument()
  })

  it('says that the profile of a competitor was not saved', async () => {
    renderChapter(makeMeasuredPages(), [makeCompetitor('Ghost')])

    await chooseBrand('Ghost')

    expect(screen.getByText('não coletado: perfil não salvo', { selector: 'p' })).toBeInTheDocument()
    const brandPart = document.getElementById('concorrentes-marca') as HTMLElement

    expect(within(brandPart).queryByText(/Procurado em:/)).not.toBeInTheDocument()
  })

  it('keeps the warning of an unconfirmed account on a profile that was not saved', async () => {
    const { pages } = makeMeasuredPages()

    renderChapter(makeMeasuredPages({ pages: pages.filter((page) => page.item !== 3) }))

    await chooseBrand('MeetGeek')

    const brandPart = document.getElementById('concorrentes-marca') as HTMLElement

    expect(within(brandPart).getByText('não coletado: perfil não salvo')).toBeInTheDocument()
    expect(within(brandPart).getByText('conta não confirmada')).toBeInTheDocument()
  })

  it.each([
    [
      ['07', '08', '09'],
      'Nos vídeos lidos de 07/12/2026 a 09/12/2026, não há um dia mais usado: segunda-feira, terça-feira e quarta-feira empatam, com 1 vídeo cada.',
    ],
    [
      ['07', '08', '14', '15', '16'],
      'Nos vídeos lidos de 07/12/2026 a 16/12/2026, não há um dia mais usado: segunda-feira e terça-feira empatam, com 2 vídeos cada.',
    ],
    [
      ['07'],
      'Só 1 vídeo entra na conta, de 07/12/2026 (segunda-feira): pouco para dizer qual é o dia mais usado.',
    ],
  ])('elects no busiest weekday from the videos of days %j', (days, sentence) => {
    renderPosts(days.map((day) => makePost(`2026-12-${day}T12:00:00-03:00`)))

    expect(screen.getByText(sentence)).toBeInTheDocument()
    expect(screen.queryByText(/o dia mais usado é/)).not.toBeInTheDocument()
  })

  it('claims no last post and no weekday when only pinned videos were read', () => {
    renderPosts(
      [
        makePost('2026-12-07T12:00:00-03:00', { pinned: true }),
        makePost('2024-05-28T12:00:00-03:00', { pinned: true }),
      ],
      { videoTotal: 300 },
    )

    expect(findTile('Último post')).toHaveTextContent('sem número')
    expect(
      screen.getByText('O mais recente entre os lidos é de 07/12/2026, com 1.500 visualizações.'),
    ).toBeInTheDocument()
    expect(screen.queryByText(/dia mais usado/)).not.toBeInTheDocument()
    expect(screen.queryByRole('list', { name: /por dia da semana/ })).not.toBeInTheDocument()
  })

  it.each([
    ['2026-12-22', '22/12/20261 dia completo sem post'],
    ['2026-12-23', '23/12/2026'],
  ])('counts only complete days since the last post of %s', (date, text) => {
    renderPosts([makePost(`${date}T12:00:00-03:00`)])

    expect(findTile('Último post').textContent).toBe(`Último post${text}`)
  })

  it('closes the list again when the brand changes', async () => {
    renderChapter()

    await userEvent.click(screen.getByRole('button', { name: 'ver mais 43' }))

    expect(listShownPosts()).toHaveLength(48)

    await chooseBrand('Otter')
    await chooseBrand('tl;dv')

    expect(listShownPosts()).toHaveLength(5)
  })

  it('lists the posts from the newest, with theme, format and link, and shows the rest on demand', async () => {
    const days = ['03', '06', '01', '05', '02', '04']

    renderPosts(days.map((day) => makePost(`2026-12-${day}T12:00:00-03:00`)))

    expect(
      screen.getByText('O mais recente é de 06/12/2026, com 1.500 visualizações.'),
    ).toBeInTheDocument()
    expect(listShownPosts()).toHaveLength(5)

    const [newest] = listShownPosts()

    expect(newest).toHaveTextContent('1.500 views06/12/2026vídeo')
    expect(newest).toHaveTextContent('Sua ata pronta em um minuto')
    expect(newest).toHaveTextContent('Tema: Produtividade · Formato: Demonstração · hipótese')
    expect(within(newest).getByRole('link', { name: 'abrir no TikTok' })).toHaveAttribute(
      'href',
      `https://www.tiktok.com/@tldv.io/video/${makeVideoId('2026-12-06T12:00:00-03:00')}`,
    )

    await userEvent.click(screen.getByRole('button', { name: 'ver mais 1' }))

    expect(listShownPosts()).toHaveLength(6)
    expect(listShownPosts()[5]).toHaveTextContent('01/12/2026')
  })

  it('warns about a post of the day of the reading and one still receiving views', () => {
    renderPosts([
      makePost('2026-12-24T08:00:00-03:00'),
      makePost('2026-12-20T12:00:00-03:00'),
      makePost('2026-11-01T12:00:00-03:00', { kind: TiktokPostKind.PHOTO, pinned: true }),
    ])

    const [today, recent, old] = listShownPosts()

    expect(today).toHaveTextContent('ainda não contado no ritmo')
    expect(today).toHaveTextContent('ainda recebendo visualizações')
    expect(recent).not.toHaveTextContent('ainda não contado no ritmo')
    expect(recent).toHaveTextContent('ainda recebendo visualizações')
    expect(old).not.toHaveTextContent('ainda recebendo visualizações')
    expect(old).toHaveTextContent('fotosfixado')
  })

  it('writes a rounded number as approximate', () => {
    renderPosts([makePost('2026-12-01T12:00:00-03:00', { views: '137.2K' })])

    expect(listShownPosts()[0]).toHaveTextContent('cerca de 137 mil views')
    expect(
      screen.getByText('O mais recente é de 01/12/2026, com cerca de 137 mil visualizações.'),
    ).toBeInTheDocument()
  })

  it('says why a post has no views without repeating the words', () => {
    renderPosts([
      makePost('2026-12-02T12:00:00-03:00', { views: { missing: 'a página não mostrou' } }),
      makePost('2026-12-01T12:00:00-03:00', { views: { missing: 'sem dado: link colado' } }),
    ])

    const [first, second] = listShownPosts()

    expect(first).toHaveTextContent('sem dado: a página não mostrou02/12/2026')
    expect(second).toHaveTextContent(/^sem dado: link colado01\/12\/2026/)
    expect(screen.getByText('O mais recente é de 02/12/2026.')).toBeInTheDocument()
  })

  it('says that a post without caption and theme was not classified', () => {
    const missing = { missing: 'sem dado: link colado' }
    const theme = { kind: TiktokStatementKind.HYPOTHESIS as const, text: 'Produtividade' }

    renderPosts([
      makePost('2026-12-02T12:00:00-03:00', {
        caption: missing,
        hashtags: [],
        theme: missing,
        format: missing,
      }),
      makePost('2026-12-01T12:00:00-03:00', { caption: missing, hashtags: [], theme }),
    ])

    const [unclassified, themed] = listShownPosts()

    expect(unclassified).toHaveTextContent('sem legenda: tema não classificado')
    expect(unclassified).toHaveTextContent('Formato: sem dado: link colado')
    expect(unclassified).not.toHaveTextContent('Tema:')
    expect(unclassified).not.toHaveTextContent('hipótese')
    expect(within(themed).getByText('sem legenda')).toBeInTheDocument()
    expect(themed).toHaveTextContent('Tema: Produtividade · Formato: Demonstração · hipótese')
  })

  it('gives no number of 84 days when the videos loaded do not reach the start of the period', () => {
    renderPosts([makePost('2026-12-01T12:00:00-03:00')], { videoTotal: 300 })

    expect(
      screen.getByText('tl;dv: lido desde 01/12, sem número de 84 dias nem de semanas.'),
    ).toBeInTheDocument()
    expect(findTile('Em 28 dias')).toHaveTextContent('lido desde 01/12')
    expect(findTile('Em 84 dias')).toHaveTextContent('lido desde 01/12')
    expect(findTile('Por semana')).toHaveTextContent('sem número')
    expect(findTile('Por semana')).not.toHaveTextContent('de 12 semanas')
    expect(findTile('Maior pausa entre dois posts')).toHaveTextContent('sem número')
  })

  it.each([
    [0, 'tl;dv: nenhum vídeo no perfil.'],
    [10, 'tl;dv: nenhum vídeo lido.'],
  ])('shows no numbers for a profile of %d videos with none read', (videoTotal, sentence) => {
    renderPosts([], { videoTotal })

    expect(screen.getByText(sentence)).toBeInTheDocument()
    expect(screen.queryByText('Em 28 dias')).not.toBeInTheDocument()
    expect(screen.queryByRole('list', { name: /por dia da semana/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('list', { name: LIST_TITLE })).not.toBeInTheDocument()
  })
})

const MOST_VIEWED_TITLE = 'Os mais vistos'
const ABOVE_NORMAL_TITLE = 'Fora da curva (3 vezes a mediana ou mais)'

function listPostsOf(title: string) {
  return within(screen.getByRole('list', { name: title })).getAllByRole('listitem')
}

describe('caption and classification of each video', () => {
  const unclassified = { missing: 'não classificado nesta leitura' }
  const notInLink = { missing: 'o link colado não traz este dado' }
  const theme = { kind: TiktokStatementKind.HYPOTHESIS as const, text: 'Vendas' }

  it('writes the hashtags after the caption', () => {
    renderPosts([
      makePost('2026-12-02T12:00:00-03:00', {
        caption: 'Hollywood is lying to us',
        hashtags: ['sales'],
      }),
      makePost('2026-12-01T12:00:00-03:00', { caption: '', hashtags: ['sales', 'corporatehumor'] }),
    ])

    const [written, onlyTags] = listShownPosts()

    expect(within(written).getByText('Hollywood is lying to us #sales')).toBeInTheDocument()
    expect(within(onlyTags).getByText('#sales #corporatehumor')).toBeInTheDocument()
  })

  it('says once that the format or the theme was not classified', () => {
    renderPosts([
      makePost('2026-12-02T12:00:00-03:00', { theme, format: unclassified }),
      makePost('2026-12-01T12:00:00-03:00', { theme: unclassified, format: unclassified }),
    ])

    const [themed, bare] = listShownPosts()

    expect(themed).toHaveTextContent('Tema: Vendas · formato não classificado · hipótese')
    expect(themed).not.toHaveTextContent('não coletado')
    expect(bare).toHaveTextContent('tema e formato não classificados')
    expect(bare).not.toHaveTextContent('hipótese')
  })

  it('keeps the reason of a pasted link and writes it only once', () => {
    renderPosts([
      makePost('2026-12-02T12:00:00-03:00', { theme: notInLink, format: notInLink }),
    ])

    const [post] = listShownPosts()

    expect(within(post).getByText(
      'Tema e formato: não coletado: o link colado não traz este dado',
    )).toBeInTheDocument()
  })
})

function makePostsWithViews(total: number, views: TiktokPost['views'] = '1500') {
  return Array.from({ length: total }, (_, offset) =>
    makePost(`2026-11-${String(offset + 1).padStart(2, '0')}T12:00:00-03:00`, { views }),
  )
}

let themedPostCount = 0

function makeThemedPosts(theme: string, total: number, views: TiktokPost['views']) {
  return Array.from({ length: total }, () => {
    themedPostCount += 1

    return makePost(`2026-10-01T12:00:${String(themedPostCount).padStart(2, '0')}-03:00`, {
      views,
      theme: { text: theme, kind: TiktokStatementKind.HYPOTHESIS },
    })
  })
}

describe('competitors most viewed, themes and formats', () => {
  it('shows the five most viewed and the videos three times the median or more', () => {
    renderChapter()

    expect(screen.getByText('O mais visto tem 137.200 visualizações.')).toBeInTheDocument()
    expect(listPostsOf(MOST_VIEWED_TITLE)).toHaveLength(5)
    expect(listPostsOf(MOST_VIEWED_TITLE)[0]).toHaveTextContent('137.200 views')
    expect(
      screen.getByText(
        '11 vídeos tiveram 3 vezes a mediana ou mais. Mediana de 2.970, sobre 48 vídeos.',
      ),
    ).toBeInTheDocument()
    expect(listPostsOf(ABOVE_NORMAL_TITLE)[0]).toHaveTextContent('137.200 views')
    expect(screen.getByRole('button', { name: 'ver mais 6' })).toBeInTheDocument()
    expect(screen.queryByText(/fora da mediana/)).not.toBeInTheDocument()
  })

  it('compares nothing for a brand with too few videos', async () => {
    renderChapter()

    await chooseBrand('Otter')

    expect(screen.getByText('poucos vídeos para comparar')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: ABOVE_NORMAL_TITLE })).not.toBeInTheDocument()
    expect(listPostsOf(MOST_VIEWED_TITLE)).toHaveLength(5)
  })

  it('says that no video stood out', async () => {
    renderChapter()

    await chooseBrand('Fireflies')

    expect(
      screen.getByText(
        'Nenhum vídeo teve 3 vezes a mediana ou mais. Mediana de 928,5, sobre 10 vídeos.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: ABOVE_NORMAL_TITLE })).not.toBeInTheDocument()
  })

  it('keeps an old pinned video among the most viewed without making the account look active', async () => {
    renderChapter()

    await chooseBrand('Tactiq')

    const [first] = listPostsOf(MOST_VIEWED_TITLE)

    expect(first).toHaveTextContent('1.500.000 views')
    expect(first).toHaveTextContent('fixado')
    expect(screen.getByText(/parada há 148 dias/)).toBeInTheDocument()
  })

  it.each([
    [1, '1 vídeo sem visualização ficou fora da mediana.'],
    [2, '2 vídeos sem visualização ficaram fora da mediana.'],
  ])('says that %d videos without views stayed out of the median', (total, sentence) => {
    const missing = Array.from({ length: total }, (_, offset) =>
      makePost(`2026-10-0${offset + 1}T12:00:00-03:00`, {
        views: { missing: 'a página não mostrou' },
      }),
    )

    renderPosts([...makePostsWithViews(10), ...missing])

    expect(screen.getByText(sentence)).toBeInTheDocument()
    expect(
      screen.getByText(
        'Nenhum vídeo teve 3 vezes a mediana ou mais. Mediana de 1.500, sobre 10 vídeos.',
      ),
    ).toBeInTheDocument()
  })

  it('counts the themes over every video read, with the median and an example link', () => {
    const theme = (text: string) => ({ kind: TiktokStatementKind.HYPOTHESIS as const, text })
    const posts = makePostsWithViews(20).map((post, offset) => {
      if (offset < 9) return { ...post, theme: theme('Vendas'), views: offset ? '100' : '200' }

      if (offset < 13) return { ...post, theme: theme('Reuniões'), views: '900' }

      return { ...post, theme: { missing: 'sem dado: link colado' } }
    })

    renderPosts(posts)

    const table = screen.getByRole('table', { name: 'Temas dos vídeos' })
    const [, leader, second] = within(table).getAllByRole('row')

    expect(leader).toHaveTextContent('Vendas9 de 20100')
    expect(within(leader).getByRole('link', { name: 'abrir no TikTok' })).toHaveAttribute(
      'href',
      posts[0].url,
    )
    expect(second).toHaveTextContent('Reuniões4 de 20900')
    expect(
      screen.getByText(
        'O tema com a maior mediana é “Reuniões”: 900 visualizações em 4 vídeos.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText('7 vídeos sem tema classificado ficaram fora da tabela.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Formatos dos vídeos' })).toHaveTextContent(
      'Demonstração20 de 20',
    )
    expect(screen.getByText(/^O formato com a maior mediana é “Demonstração”/)).toBeInTheDocument()
    expect(screen.getByText(/^Formato é uma hipótese pela legenda/)).toBeInTheDocument()
  })

  it('says how many videos without views stayed out of the median of a theme', () => {
    const missing = { missing: 'a página não mostrou' }

    renderPosts([
      makePost('2026-12-03T12:00:00-03:00', { views: '9000' }),
      makePost('2026-12-02T12:00:00-03:00', { views: missing }),
      makePost('2026-12-01T12:00:00-03:00', { views: missing }),
    ])

    expect(
      screen.getByText(
        'O tema mais postado é “Produtividade”, com 3 vídeos; poucos vídeos por tema para comparar visualizações.',
      ),
    ).toBeInTheDocument()

    const table = screen.getByRole('table', { name: 'Temas dos vídeos' })
    const [, row] = within(table).getAllByRole('row')

    expect(row).toHaveTextContent('3 de 39.0002 sem visualização, fora da conta')
  })

  it('names in the sentence only a theme with three videos with views', () => {
    const posts = [
      ...makeThemedPosts('Produtividade', 1, '9000'),
      ...makeThemedPosts('Reuniões', 3, '900'),
    ]

    renderPosts(posts)

    expect(
      screen.getByText(
        'O tema com a maior mediana é “Reuniões”: 900 visualizações em 3 vídeos.',
      ),
    ).toBeInTheDocument()

    const table = screen.getByRole('table', { name: 'Temas dos vídeos' })

    expect(table).toHaveTextContent('Produtividade1 de 49.000')
  })

  it('says how many videos with views stayed behind the theme of the sentence', () => {
    renderPosts([
      ...makeThemedPosts('Reuniões', 3, '900'),
      ...makeThemedPosts('Reuniões', 1, { missing: 'a página não mostrou' }),
    ])

    expect(
      screen.getByText(
        'O tema com a maior mediana é “Reuniões”: 900 visualizações, sobre 3 vídeos com visualização.',
      ),
    ).toBeInTheDocument()
  })

  it('names every theme tied as the most posted when none has three videos with views', () => {
    renderPosts([
      ...makeThemedPosts('Reuniões', 2, '900'),
      ...makeThemedPosts('Vendas', 2, '100'),
    ])

    expect(
      screen.getByText(
        'Os temas mais postados são “Reuniões” e “Vendas”, com 2 vídeos cada; poucos vídeos por tema para comparar visualizações.',
      ),
    ).toBeInTheDocument()
  })

  it('leaves out of the most posted a theme with fewer videos', () => {
    renderPosts([
      ...makeThemedPosts('Vendas', 1, '100'),
      ...makeThemedPosts('Reuniões', 2, '900'),
    ])

    expect(
      screen.getByText(
        'O tema mais postado é “Reuniões”, com 2 vídeos; poucos vídeos por tema para comparar visualizações.',
      ),
    ).toBeInTheDocument()
  })

  it('says that no theme stands out when four or more tie as the most posted', () => {
    renderPosts(
      ['Vendas', 'Reuniões', 'Humor', 'Fala de IA'].flatMap((theme) =>
        makeThemedPosts(theme, 1, '100'),
      ),
    )

    expect(
      screen.getByText(
        'Nenhum tema se destaca: 4 empatam com 1 vídeo cada; poucos vídeos por tema para comparar visualizações.',
      ),
    ).toBeInTheDocument()
  })

  it('still names the themes when only three tie as the most posted', () => {
    renderPosts(
      ['Vendas', 'Reuniões', 'Humor'].flatMap((theme) => makeThemedPosts(theme, 1, '100')),
    )

    expect(screen.getByText(/^Os temas mais postados são “/)).toBeInTheDocument()
    expect(screen.queryByText(/Nenhum tema se destaca/)).not.toBeInTheDocument()
  })

  it('says that nothing was classified and that there are no views instead of empty tables', () => {
    const missing = { missing: 'sem dado: link colado' }

    renderPosts(
      makePostsWithViews(2, missing).map((post) => ({ ...post, theme: missing, format: missing })),
    )

    expect(screen.getByText('tema não classificado nos 2 vídeos lidos')).toBeInTheDocument()
    expect(screen.getByText('formato não classificado nos 2 vídeos lidos')).toBeInTheDocument()
    expect(screen.queryByRole('table', { name: 'Temas dos vídeos' })).not.toBeInTheDocument()
    expect(screen.getByText('sem dado', { selector: 'p' })).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: MOST_VIEWED_TITLE })).not.toBeInTheDocument()
  })
})
