import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CompetitorRole, type Competitor } from '@/api/models/competitor'
import {
  TiktokAccountConfirmation,
  TiktokBrandMentionAnswer,
  type TiktokPagesStudy,
  type TiktokPost,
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
import { CreatorsSection } from '@/pages/channel/tiktok/components/chapters/creators/creators-section'

const { YES, NO, UNKNOWN } = TiktokBrandMentionAnswer
const NOT_SEARCHED = 'não coletado: nenhuma busca de marca salva'
const { UNCONFIRMED, NOT_FOUND } = TiktokAccountConfirmation

const SEAL = makeVideoId('2026-10-05T12:00:00Z')
const HASHTAG = makeVideoId('2026-11-10T12:00:00Z')
const NO_COUNTRY = makeVideoId('2026-12-01T12:00:00Z')
const OTTER_ONLY = makeVideoId('2026-09-15T12:00:00Z')

const PART_IDS = [
  'criadores-reais',
  'criadores-faltando',
  'criadores-pagamentos',
  'criadores-web',
  'criadores-perfis',
  'criadores-tipos',
]

function about(brand: string, answer = YES, reason = `fala de ${brand}`) {
  return { brand, about: answer, reason }
}

function creatorPost(videoId: string, account: string, overrides: Partial<TiktokPost> = {}) {
  return makeTiktokPost({
    videoId,
    account,
    brandMentions: [about('tl;dv')],
    ...overrides,
  })
}

function search(brand: string, item: number, videoIds: string[], term = brand) {
  return makeTiktokVideoSearch({ brand, term, item, videoIds })
}

function makeBrandProfile(
  item: number,
  brand: string,
  account: string | undefined,
  confirmation = TiktokAccountConfirmation.CONFIRMED,
) {
  return makeTiktokProfile({ item, owner: { brand }, account, confirmation })
}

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

function makeStudy(overrides: Partial<TiktokPagesStudy> = {}): TiktokPagesStudy {
  return makeTiktokPages({
    pages: [1, 2, 3, 7, 8, 9, 10].map((item) => makeTiktokSavedPage({ item })),
    profiles: [
      makeBrandProfile(1, 'tl;dv', 'tldv.io'),
      makeBrandProfile(2, 'Otter', 'otter.ai', UNCONFIRMED),
      makeBrandProfile(3, 'Fathom', undefined, NOT_FOUND),
      makeTiktokProfile({
        item: 4,
        owner: { creator: true },
        account: 'Ana.Cria',
        followers: '450300',
      }),
    ],
    posts: [
      creatorPost(SEAL, 'ana.cria', { views: '154600' }),
      creatorPost(HASHTAG, 'bob', { views: { missing: 'sem dado' }, hashtags: ['publi'] }),
      creatorPost(NO_COUNTRY, 'carla', { hashtags: ['ata', 'reuniao'] }),
      creatorPost(OTTER_ONLY, 'dani', {
        brandMentions: [about('Otter')],
        language: { missing: 'não anotado' },
        caption: { missing: 'sem legenda' },
        hashtags: [],
      }),
    ],
    searches: [
      search('tl;dv', 7, [SEAL, HASHTAG, NO_COUNTRY]),
      search('tl;dv', 8, [SEAL], 'tldv review'),
      search('Otter', 9, [OTTER_ONLY]),
      search('Fathom', 10, []),
    ],
    insideVideos: [
      makeTiktokInsideVideo({ videoId: SEAL, country: 'BR', paidLabelSeen: true }),
      makeTiktokInsideVideo({ videoId: HASHTAG, country: 'AU' }),
    ],
    ...overrides,
  })
}

function renderChapter(
  tiktokPages = makeStudy(),
  competitors = [makeCompetitor('Tactiq')],
  hasCompetitorsError = false,
) {
  return renderTiktokRound(<CreatorsSection />, {
    data: { scriptVersion: 2, tiktokPages },
    competitors,
    hasCompetitorsError,
  })
}

function findPart(id: string) {
  return document.getElementById(id) as HTMLElement
}

function findRow(brand: string) {
  const table = screen.getByRole('table', { name: 'UGC por marca' })

  return within(table).getByText(brand, { selector: 'th p' }).closest('tr') as HTMLElement
}

function findCells(brand: string) {
  return within(findRow(brand)).getAllByRole('cell')
}

function findVideo(account: string) {
  const link = within(findPart('criadores-ugc')).getByRole('link', { name: account })

  return link.closest('li') as HTMLElement
}

describe('brand UGC in the creators chapter', () => {
  it('opens with the videos of each country group and the declared partnerships', () => {
    renderChapter()

    expect(
      screen.getByText(
        'Achamos vídeos de terceiros sobre 2 das 3 marcas com busca salva: pelo menos 1 do Brasil, 1 do exterior e 2 com país não confirmado. 2 declaram parceria; 2 não conferidos.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('quem faz vídeo sobre as marcas')).toBeInTheDocument()
    expect(
      screen.getByText('UGC: vídeo sobre a marca publicado por outra pessoa, pago ou não'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        /^lido em .+ · achados nas buscas salvas do TikTok, que não mostram todos os vídeos\. Por isso cada número é "pelo menos", com certeza média\.$/,
      ),
    ).toBeInTheDocument()
  })

  it('says which group has nothing and that no video was checked for partnership', () => {
    renderChapter(
      makeStudy({
        posts: [creatorPost(NO_COUNTRY, 'carla')],
        searches: [search('tl;dv', 7, [NO_COUNTRY])],
      }),
    )

    expect(
      screen.getByText(
        'Achamos vídeos de terceiros sobre a única marca com busca salva: nenhum achado do Brasil, nenhum achado do exterior e pelo menos 1 com país não confirmado. Publi não conferida no único vídeo.',
      ),
    ).toBeInTheDocument()
  })

  it.each([
    ['no video was checked', [undefined, undefined], 'Publi não conferida em nenhum dos 2 vídeos.'],
    ['some were checked', [false, undefined], 'Nenhum aviso de publi visto; 1 vídeo não conferido.'],
    ['all were checked', [false, false], 'Nenhum aviso de publi visto.'],
    ['one declares', [true, undefined], '1 declara parceria; 1 não conferido.'],
  ])('tells how many videos were not checked when %s', (_way, seals, sentence) => {
    const videoIds = seals.map((_seal, position) => makeVideoId('2026-12-01T12:00:00Z', position + 1))

    renderChapter(
      makeStudy({
        posts: videoIds.map((videoId, position) => creatorPost(videoId, `conta${position}`)),
        searches: [search('tl;dv', 7, videoIds)],
        insideVideos: videoIds.flatMap((videoId, position) => {
          const paidLabelSeen = seals[position]

          return paidLabelSeen === undefined
            ? []
            : [makeTiktokInsideVideo({ videoId, paidLabelSeen })]
        }),
      }),
    )

    expect(findPart('criadores-ugc')).toHaveTextContent(`com país não confirmado. ${sentence}`)
  })

  it('tells apart the brands without own search that other searches mention', () => {
    renderChapter(
      makeStudy({
        posts: [creatorPost(SEAL, 'ana.cria', { brandMentions: [about('tl;dv'), about('Tactiq')] })],
        searches: [search('tl;dv', 7, [SEAL])],
      }),
    )

    expect(findPart('criadores-ugc')).toHaveTextContent(
      'sobre a única marca com busca salva e 1 marca sem busca própria, citada nas buscas das outras:',
    )
    expect(findRow('Tactiq')).toHaveTextContent('sem busca própria salva')

    const [brazil, abroad, unconfirmed] = findCells('Tactiq')

    expect(brazil).toHaveTextContent('@ana.cria')
    expect(abroad).toHaveTextContent(/^não coletado$/)
    expect(unconfirmed).toHaveTextContent(/^não coletado$/)
  })

  it('says when the only videos are about a brand without own search', () => {
    renderChapter(
      makeStudy({
        posts: [creatorPost(SEAL, 'ana.cria', { brandMentions: [about('Tactiq')] })],
        searches: [search('tl;dv', 7, [SEAL])],
      }),
    )

    expect(findPart('criadores-ugc')).toHaveTextContent(
      'Achamos vídeos de terceiros só sobre 1 marca sem busca própria, citada nas buscas das outras:',
    )
  })

  it('names the single searched brand when its search found nothing', () => {
    renderChapter(makeStudy({ posts: [], searches: [search('tl;dv', 7, [])] }))

    expect(
      screen.getByText('Nenhum vídeo de terceiros achado nas buscas de 1 marca.'),
    ).toBeInTheDocument()
  })

  it('says when a left out video has no reason written down', () => {
    renderChapter(
      makeStudy({
        posts: [creatorPost(SEAL, 'eva', { brandMentions: [] })],
        searches: [search('tl;dv', 7, [SEAL])],
      }),
    )

    expect(findPart('criadores-ugc')).toHaveTextContent('@eva · sem motivo anotado')
  })

  it('says that the searches found no third party video', () => {
    renderChapter(makeStudy({ posts: [] }))

    expect(
      screen.getByText('Nenhum vídeo de terceiros achado nas buscas das 3 marcas.'),
    ).toBeInTheDocument()
  })

  it('keeps the table and the account warnings when no brand search was saved', () => {
    renderChapter(makeStudy({ searches: [], posts: [] }))

    expect(within(findPart('criadores-ugc')).getByText(NOT_SEARCHED)).toHaveClass(
      'italic',
      'text-attention',
    )
    expect(screen.getAllByText('não coletado: nenhuma busca desta marca salva')).toHaveLength(4)
    expect(findRow('Otter')).toHaveTextContent('conta não confirmada')
  })

  it('shows each brand with its total, accounts, searches and the three groups apart', () => {
    renderChapter()

    const row = findRow('tl;dv')

    expect(
      screen.getAllByRole('columnheader').map((header) => header.textContent),
    ).toEqual(expect.arrayContaining(['Marca', 'Brasil', 'Exterior', 'País não confirmado']))
    expect(row).toHaveTextContent('pelo menos 3 vídeos, de 3 contas')
    expect(row).toHaveTextContent('soma os três grupos')
    expect(row).toHaveTextContent('buscas: "tl;dv", "tldv review"')

    const [brazil, abroad, unconfirmed] = findCells('tl;dv')

    expect(brazil).toHaveTextContent('@ana.cria')
    expect(abroad).toHaveTextContent('@bob')
    expect(unconfirmed).toHaveTextContent('@carla')
    expect(findRow('Otter')).toHaveTextContent('pelo menos 1 vídeo, de 1 conta')
    expect(findCells('Otter')[0]).toHaveTextContent('nenhum achado')
  })

  it('tells apart a brand searched without videos from a brand not searched', () => {
    renderChapter()

    const [searched] = findCells('Fathom')
    const [notSearched] = findCells('Tactiq')

    expect(searched).toHaveTextContent('nenhum vídeo de terceiros achado nas buscas feitas: "Fathom"')
    expect(searched).toHaveAttribute('colspan', '3')
    expect(notSearched).toHaveTextContent('não coletado: nenhuma busca desta marca salva')
    expect(notSearched).toHaveAttribute('colspan', '3')
  })

  it('warns about the three account situations', () => {
    renderChapter()

    const caveat = 'se a marca tiver conta, vídeos dela podem estar nesta contagem'

    expect(findRow('Otter')).toHaveTextContent('conta não confirmada')
    expect(findRow('Fathom')).toHaveTextContent('conta não encontrada')
    expect(findRow('Tactiq')).toHaveTextContent('perfil não salvo')
    expect(findRow('tl;dv')).not.toHaveTextContent(/conta não|perfil não/)
    expect(screen.queryByText(caveat)).not.toBeInTheDocument()
  })

  it.each([
    ['not found', [makeBrandProfile(1, 'tl;dv', undefined, NOT_FOUND)], 'conta não encontrada'],
    ['not saved', [], 'perfil não salvo'],
  ])('adds that own videos may be counted when the account was %s', (_way, profiles, warning) => {
    renderChapter(makeStudy({ profiles }))

    expect(findRow('tl;dv')).toHaveTextContent(warning)
    expect(findRow('tl;dv')).toHaveTextContent(
      'se a marca tiver conta, vídeos dela podem estar nesta contagem',
    )
  })

  it('describes each video with link, views, date, country and disclosure', () => {
    renderChapter()

    const link = screen.getByRole('link', { name: '@ana.cria' })

    expect(link).toHaveAttribute('href', `https://www.tiktok.com/@ana.cria/video/${SEAL}`)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(findVideo('@ana.cria')).toHaveTextContent('154.600 visualizações · 05/10/2026')
    expect(findVideo('@ana.cria')).toHaveTextContent(
      '450.300 seguidores · Brasil · publi declarada pelo selo',
    )
    expect(findVideo('@bob')).toHaveTextContent('visualizações: sem dado')
    expect(findVideo('@bob')).toHaveTextContent('Austrália · publi declarada por hashtag (#publi)')
    expect(findVideo('@bob')).not.toHaveTextContent('seguidores')
    expect(findVideo('@carla')).toHaveTextContent('cerca de 1,2 mil visualizações')
    expect(findVideo('@carla')).toHaveTextContent(
      'país não confirmado · legenda em português (hipótese) · publi não conferida',
    )
    expect(findVideo('@dani')).not.toHaveTextContent('legenda em')
  })

  it('keeps caption, hashtags and the reason for counting inside each video', () => {
    renderChapter()

    const video = findVideo('@carla')

    expect(within(video).getByText('ver legenda e motivo').closest('details')).not.toHaveAttribute(
      'open',
    )
    expect(video).toHaveTextContent('Sua ata pronta em um minuto #ata #reuniao')
    expect(video).toHaveTextContent('Por que conta: fala de tl;dv (hipótese)')
    expect(findVideo('@dani')).toHaveTextContent('sem legenda')
  })

  it('counts a video about two brands in both rows and once overall', () => {
    renderChapter(
      makeStudy({
        posts: [creatorPost(SEAL, 'ana.cria', { brandMentions: [about('tl;dv'), about('Otter')] })],
        searches: [search('tl;dv', 7, [SEAL]), search('Otter', 9, [SEAL])],
      }),
    )

    expect(findRow('tl;dv')).toHaveTextContent('@ana.cria')
    expect(findRow('Otter')).toHaveTextContent('@ana.cria')
    expect(screen.getByText(/: pelo menos 1 do Brasil,/)).toBeInTheDocument()
  })

  it('shows three videos of a group and the rest on demand', async () => {
    const videoIds = [1, 2, 3, 4].map((sequence) => makeVideoId('2026-12-01T12:00:00Z', sequence))

    renderChapter(
      makeStudy({
        posts: videoIds.map((videoId, position) => creatorPost(videoId, `conta${position}`)),
        searches: [search('tl;dv', 7, videoIds)],
        insideVideos: [],
      }),
    )

    expect(within(findRow('tl;dv')).getAllByRole('link')).toHaveLength(3)

    await userEvent.click(within(findRow('tl;dv')).getByRole('button', { name: 'ver mais 1' }))

    expect(within(findRow('tl;dv')).getAllByRole('link')).toHaveLength(4)
  })

  it('lists what was left out of each brand, with the reason where it was judged', () => {
    const [own, other, unrelated, unknown] = [1, 2, 3, 4].map((sequence) =>
      makeVideoId('2026-11-20T12:00:00Z', sequence),
    )

    renderChapter(
      makeStudy({
        posts: [
          creatorPost(own, 'tldv.io'),
          creatorPost(other, 'otter.ai'),
          creatorPost(unrelated, 'eva', {
            brandMentions: [about('tl;dv', NO, 'fala de outra ferramenta')],
          }),
          creatorPost(unknown, 'fabio', { brandMentions: [about('tl;dv', UNKNOWN, 'áudio baixo')] }),
        ],
        searches: [search('tl;dv', 7, [own, other, unrelated, unknown])],
      }),
    )

    const leftOut = screen.getByText('tl;dv: 4 vídeos fora da contagem').closest('details') as HTMLElement

    expect(leftOut).toHaveTextContent('1 da conta da própria marca')
    expect(leftOut).toHaveTextContent('1 da conta de outra marca estudada')
    expect(leftOut).toHaveTextContent('1 não fala da marca')
    expect(leftOut).toHaveTextContent('@eva · fala de outra ferramenta (hipótese)')
    expect(leftOut).toHaveTextContent('1 em que não dá para saber')
    expect(leftOut).toHaveTextContent('@fabio · áudio baixo (hipótese)')
    expect(within(leftOut).getAllByRole('link').map((link) => link.textContent)).toEqual([
      '@eva',
      '@fabio',
    ])
  })

  it('keeps what was read outside TikTok closed until its shortcut is used', async () => {
    Element.prototype.scrollIntoView = vi.fn()
    renderChapter()

    const background = document.getElementById('criadores-fora') as HTMLDetailsElement

    expect(background).not.toHaveAttribute('open')
    expect(background.querySelector('summary')).toHaveTextContent(
      /^Lido fora do TikTok: \d+ criadores? confirmados?, \d+ citados? em sites e \d+ (valor|valores) de pagamento$/,
    )
    PART_IDS.slice(0, 4).forEach((id) => expect(background.querySelector(`#${id}`)).not.toBeNull())

    await userEvent.click(screen.getByRole('button', { name: 'Lido fora do TikTok' }))

    expect(background).toHaveAttribute('open')
  })

  it('warns when the project competitors did not load', () => {
    renderChapter(makeStudy(), [], true)

    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível carregar os concorrentes')
  })

  it('keeps the six parts and no brand UGC in a round without version', () => {
    renderTiktokRound(<CreatorsSection />)

    expect(document.getElementById('criadores-ugc')).toBeNull()
    expect(document.getElementById('criadores-fora')).toBeNull()
    expect(screen.getByText('quem publica, quanto se paga e quem a web cita')).toBeInTheDocument()
    PART_IDS.forEach((id) => expect(document.getElementById(id)).not.toBeNull())
  })
})

const MONTH_HEADERS = [
  'antes de jul/26',
  'jul/26',
  'ago/26',
  'set/26',
  'out/26',
  'nov/26',
  'dez/26, até 23/12',
]
const MONTH_TABLE = 'Vídeos de terceiros por mês:'
const EMPTY_GROUP = 'nenhum vídeo achado neste grupo nas buscas feitas'

function makeBrandStudy(dates: string[], overrides: Partial<TiktokPagesStudy> = {}) {
  const videoIds = dates.map((date, position) => makeVideoId(date, position + 1))

  return makeStudy({
    posts: videoIds.map((videoId, position) => creatorPost(videoId, `conta${position}`)),
    searches: [search('tl;dv', 7, videoIds)],
    insideVideos: [
      makeTiktokInsideVideo({ videoId: videoIds[0], country: 'BR' }),
      makeTiktokInsideVideo({ videoId: videoIds[1] ?? '1', country: 'AU' }),
    ],
    ...overrides,
  })
}

const UNCONFIRMED_TABLE = `${MONTH_TABLE} País não confirmado`

function makeTwoReadingsStudy(
  readAt: string,
  dates: string[],
  otherDates = ['2026-12-10T12:00:00Z'],
) {
  const videoIds = dates.map((date, position) => makeVideoId(date, position + 1))
  const otherIds = otherDates.map((date, position) => makeVideoId(date, position + 50))

  return makeStudy({
    pages: [
      makeTiktokSavedPage({ item: 7, readAt }),
      makeTiktokSavedPage({ item: 9, readAt: '2026-12-24T10:00:00-03:00' }),
    ],
    posts: [
      ...videoIds.map((videoId, position) => creatorPost(videoId, `conta${position}`)),
      ...otherIds.map((videoId) => creatorPost(videoId, 'dani', { brandMentions: [about('Otter')] })),
    ],
    searches: [search('tl;dv', 7, videoIds), search('Otter', 9, otherIds)],
    insideVideos: [],
  })
}

function findMonthCells(table: string, name: string) {
  const header = within(screen.getByRole('table', { name: table })).getByRole('rowheader', {
    name: new RegExp(`^${name}`),
  })

  return within(header.closest('tr') as HTMLElement)
    .getAllByRole('cell')
    .map((cell) => cell.textContent)
}

function listShortcuts() {
  return screen.getAllByRole('button').map((button) => button.textContent)
}

describe('brand UGC by month in the creators chapter', () => {
  it('puts the months and the repeating creators after the brand UGC', () => {
    renderChapter()

    expect(listShortcuts()).toEqual(
      expect.arrayContaining(['UGC por marca', 'Vídeos por mês', 'Quem repete']),
    )
    expect(
      [...document.querySelectorAll('[id^="criadores-"]')].map((part) => part.id).slice(0, 5),
    ).toEqual([
      'criadores-ugc',
      'criadores-frequencia',
      'criadores-repetem',
      'criadores-ritmo',
      'criadores-fora',
    ])
  })

  it('opens with the last month of the brand with most videos, group by group', () => {
    renderChapter(
      makeBrandStudy([
        '2026-12-02T12:00:00Z',
        '2026-12-03T12:00:00Z',
        '2026-12-04T12:00:00Z',
      ]),
    )

    expect(
      screen.getByText(
        'Em dez/26, até 23/12, a tl;dv teve pelo menos 1 vídeo de terceiros no Brasil, 1 no exterior e 1 com país não confirmado.',
      ),
    ).toBeInTheDocument()
  })

  it('warns in the opening when the leading brand account is unconfirmed', () => {
    const videoId = makeVideoId('2026-12-05T12:00:00Z')

    renderChapter(
      makeStudy({
        posts: [creatorPost(videoId, 'dani', { brandMentions: [about('Otter')] })],
        searches: [search('Otter', 9, [videoId])],
        insideVideos: [],
      }),
    )

    expect(
      screen.getByText(
        'Em dez/26, até 23/12, a Otter (conta não confirmada) teve pelo menos 1 vídeo de terceiros com país não confirmado, nenhum achado no Brasil e nenhum achado no exterior.',
      ),
    ).toBeInTheDocument()
  })

  it('says that the last month has no third party video', () => {
    renderChapter(makeBrandStudy(['2026-10-02T12:00:00Z']))

    expect(
      screen.getByText('Nenhum vídeo de terceiros achado em dez/26, até 23/12.'),
    ).toBeInTheDocument()
  })

  it('shows one board per group, with the months up to the day before the reading', () => {
    renderChapter()

    const table = screen.getByRole('table', { name: `${MONTH_TABLE} Brasil` })

    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Marca', ...MONTH_HEADERS])
    expect(screen.getByRole('table', { name: `${MONTH_TABLE} Exterior` })).toBeInTheDocument()
    expect(
      screen.getByRole('table', { name: `${MONTH_TABLE} País não confirmado` }),
    ).toBeInTheDocument()
  })

  it('counts each group on its own board, without adding them up', () => {
    renderChapter()

    const none = 'nenhum achado'

    expect(findMonthCells(`${MONTH_TABLE} Brasil`, 'tl;dv')).toEqual([
      none,
      none,
      none,
      none,
      'pelo menos 11 conta',
      none,
      none,
    ])
    expect(findMonthCells(`${MONTH_TABLE} Exterior`, 'tl;dv')).toEqual([
      none,
      none,
      none,
      none,
      none,
      'pelo menos 11 conta',
      none,
    ])
  })

  it('keeps videos older than the six months in their own column', () => {
    renderChapter(makeBrandStudy(['2026-05-10T12:00:00Z', '2026-07-10T12:00:00Z']))

    expect(findMonthCells(`${MONTH_TABLE} Brasil`, 'tl;dv')[0]).toBe('pelo menos 11 conta')
    expect(findMonthCells(`${MONTH_TABLE} Exterior`, 'tl;dv')[1]).toBe('pelo menos 11 conta')
  })

  it('replaces the table of a group without any video by a sentence', () => {
    renderChapter(makeBrandStudy(['2026-12-02T12:00:00Z']))

    expect(screen.queryByRole('table', { name: `${MONTH_TABLE} Exterior` })).not.toBeInTheDocument()
    expect(within(findPart('criadores-frequencia')).getAllByText(EMPTY_GROUP)).toHaveLength(2)
  })

  it('leaves a brand without search out of the boards and names it below', () => {
    renderChapter()

    const table = screen.getByRole('table', { name: `${MONTH_TABLE} Brasil` })

    expect(within(table).queryByText('Tactiq')).not.toBeInTheDocument()
    expect(within(table).getByText('Fathom')).toBeInTheDocument()
    expect(screen.getByText('Sem busca salva: Tactiq.')).toBeInTheDocument()
  })

  it('tells when each brand was read only if the days differ', () => {
    renderChapter()

    expect(within(findPart('criadores-frequencia')).queryByText(/^lida em/)).not.toBeInTheDocument()
  })

  it('tells the reading day of each brand when they differ', () => {
    renderChapter(
      makeStudy({
        pages: [
          makeTiktokSavedPage({ item: 7 }),
          makeTiktokSavedPage({ item: 9, readAt: '2026-12-22T10:00:00-03:00' }),
        ],
      }),
    )

    const table = screen.getByRole('table', { name: `${MONTH_TABLE} País não confirmado` })

    expect(within(table).getByRole('rowheader', { name: /^Otter/ })).toHaveTextContent(
      'lida em 22/12/2026',
    )
  })

  it('leaves the videos of the reading day out of the months and says so', () => {
    renderChapter(makeBrandStudy(['2026-12-24T02:00:00Z', '2026-12-24T12:00:00Z']))

    expect(findMonthCells(`${MONTH_TABLE} Exterior`, 'tl;dv').at(-1)).toBe('nenhum achado')
    expect(
      within(findPart('criadores-frequencia')).getByText(
        'Mais 1 vídeo de 24/12 fica fora dos meses: a contagem para na véspera da leitura.',
      ),
    ).toBeInTheDocument()
  })

  it('shows as not collected the month after the reading of a brand', () => {
    renderChapter(makeTwoReadingsStudy('2026-11-30T10:00:00-03:00', ['2026-11-10T12:00:00Z']))

    expect(findMonthCells(UNCONFIRMED_TABLE, 'tl;dv').slice(-2)).toEqual([
      'pelo menos 11 conta',
      'não coletado',
    ])
    expect(findMonthCells(UNCONFIRMED_TABLE, 'Otter').slice(-2)).toEqual([
      'nenhum achado',
      'pelo menos 11 conta',
    ])
  })

  it('cuts each brand on the eve of its own reading, in the table and in the opening', () => {
    renderChapter(
      makeTwoReadingsStudy('2026-12-22T10:00:00-03:00', [
        '2026-12-02T12:00:00Z',
        '2026-12-03T12:00:00Z',
        '2026-12-22T12:00:00Z',
      ]),
    )

    expect(findMonthCells(UNCONFIRMED_TABLE, 'tl;dv').at(-1)).toBe('pelo menos 22 contas')
    expect(findPart('criadores-frequencia')).toHaveTextContent(
      'Em dez/26, até 21/12, a tl;dv teve pelo menos 2 vídeos de terceiros com país não confirmado',
    )
    expect(findPart('criadores-frequencia')).toHaveTextContent(
      'Mais 1 vídeo de 22/12 fica fora dos meses: a contagem para na véspera da leitura.',
    )
  })

  it('does not cite one common day when nothing was found and the readings differ', () => {
    renderChapter(makeTwoReadingsStudy('2026-11-30T10:00:00-03:00', ['2026-10-10T12:00:00Z'], []))

    expect(
      screen.getByText(
        'Nenhum vídeo de terceiros achado em dez/26, até a véspera da leitura de cada marca.',
      ),
    ).toBeInTheDocument()
  })

  it('uses the same cut for who repeats', () => {
    const videoIds = ['2026-11-10T12:00:00Z', '2026-11-30T12:00:00Z'].map((date, position) =>
      makeVideoId(date, position + 1),
    )

    renderChapter(
      makeStudy({
        pages: [
          makeTiktokSavedPage({ item: 7, readAt: '2026-11-30T10:00:00-03:00' }),
          makeTiktokSavedPage({ item: 9 }),
        ],
        posts: videoIds.map((videoId) => creatorPost(videoId, 'ana.cria')),
        searches: [search('tl;dv', 7, videoIds), search('Otter', 9, [])],
        insideVideos: [],
      }),
    )

    expect(findMonthCells('Criadores que repetem', '@ana.cria').slice(-3, -1)).toEqual([
      'pelo menos 1',
      'não coletado',
    ])
    expect(findPart('criadores-repetem')).toHaveTextContent('Mais 1 vídeo de 30/11 fica fora dos meses')
  })

  it('does not show as zero what was not searched for a brand', () => {
    renderChapter(
      makeStudy({
        posts: [creatorPost(SEAL, 'ana.cria', { brandMentions: [about('Tactiq')] })],
        searches: [search('tl;dv', 7, [SEAL])],
        insideVideos: [],
      }),
    )

    const notCollected = 'não coletado'

    expect(findMonthCells(UNCONFIRMED_TABLE, 'Tactiq')).toEqual([
      notCollected,
      notCollected,
      notCollected,
      notCollected,
      'pelo menos 11 conta',
      notCollected,
      notCollected,
    ])
  })

  it('warns about the unconfirmed account in the brand row of the boards', () => {
    renderChapter()

    const table = screen.getByRole('table', { name: `${MONTH_TABLE} País não confirmado` })

    expect(
      within(table).getByRole('rowheader', { name: 'Otter (conta não confirmada)' }),
    ).toBeInTheDocument()
  })

  it('shows only the sentence and hides who repeats when no brand search was saved', () => {
    renderChapter(makeStudy({ searches: [], posts: [] }))

    const part = findPart('criadores-frequencia')

    expect(within(part).getByText(NOT_SEARCHED)).toBeInTheDocument()
    expect(within(part).queryByRole('table')).not.toBeInTheDocument()
    expect(document.getElementById('criadores-repetem')).toBeNull()
    expect(listShortcuts()).not.toContain('Quem repete')
  })

  it('lists who made more than one video about a brand, by month and country', () => {
    const [first, second, third] = [
      '2026-10-05T12:00:00Z',
      '2026-10-20T12:00:00Z',
      '2026-12-01T12:00:00Z',
    ].map((date, position) => makeVideoId(date, position + 1))

    renderChapter(
      makeStudy({
        posts: [first, second, third].map((videoId) => creatorPost(videoId, 'ana.cria')),
        searches: [search('tl;dv', 7, [first, second, third])],
        insideVideos: [first, second].map((videoId) =>
          makeTiktokInsideVideo({ videoId, country: 'BR' }),
        ),
      }),
    )

    const none = 'nenhum achado'
    const part = findPart('criadores-repetem')
    const table = within(part).getByRole('table', { name: 'Criadores que repetem' })

    expect(
      within(part).getByText(
        '1 criador fez mais de um vídeo sobre a mesma marca nas buscas salvas.',
      ),
    ).toBeInTheDocument()
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Criador', 'Marca', ...MONTH_HEADERS, 'Países'])
    expect(within(table).getByRole('link', { name: '@ana.cria' })).toHaveAttribute(
      'href',
      'https://www.tiktok.com/@ana.cria',
    )
    expect(findMonthCells('Criadores que repetem', '@ana.cria')).toEqual([
      'tl;dv',
      none,
      none,
      none,
      none,
      'pelo menos 2',
      none,
      'pelo menos 1',
      '2 no Brasil, 1 com país não confirmado',
    ])
  })

  it('warns that a repeating creator has a video from the reading day', () => {
    const [first, second] = ['2026-12-01T12:00:00Z', '2026-12-24T12:00:00Z'].map(
      (date, position) => makeVideoId(date, position + 1),
    )

    renderChapter(
      makeStudy({
        posts: [first, second].map((videoId) => creatorPost(videoId, 'ana.cria')),
        searches: [search('tl;dv', 7, [first, second])],
      }),
    )

    expect(
      within(findPart('criadores-repetem')).getByText(
        'Mais 1 vídeo de 24/12 fica fora dos meses: a contagem para na véspera da leitura.',
      ),
    ).toBeInTheDocument()
  })

  it('says that nobody repeated a brand', () => {
    renderChapter()

    const part = findPart('criadores-repetem')

    expect(
      within(part).getByText(
        'Nenhum criador com mais de um vídeo sobre a mesma marca nas buscas feitas.',
      ),
    ).toBeInTheDocument()
    expect(within(part).queryByRole('table')).not.toBeInTheDocument()
  })
})
