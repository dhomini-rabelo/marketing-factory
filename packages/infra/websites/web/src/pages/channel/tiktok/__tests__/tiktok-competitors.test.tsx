import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CompetitorRole, type Competitor } from '@/api/models/competitor'
import {
  TiktokBrandStatus,
  TiktokCallToAction,
  TiktokPromiseReach,
  TiktokQueryStatus,
  type TiktokCompetitorSheet,
  type TiktokCompetitorsStudy,
  TiktokEvidenceWarning,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokAnnotationEvidence,
  makeTiktokCompetitorAd,
  makeTiktokRoundData,
  makeTiktokWebEvidence,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { CompetitorsSection } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-section'

function makeCompetitor(name: string, overrides: Partial<Competitor> = {}): Competitor {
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
    ...overrides,
  }
}

function makeStudy(overrides: Partial<TiktokCompetitorsStudy> = {}): TiktokCompetitorsStudy {
  return { opening: null, sheets: [], onTikTok: [], ads: [], promises: [], brazil: [], criticisms: [], ...overrides }
}

function renderChapter(
  study: Partial<TiktokCompetitorsStudy> = {},
  competitors: Competitor[] = [],
  openedBrands: string[] = [],
) {
  const { web } = makeTiktokRoundData()
  const brandPages = openedBrands.map((brand) => ({ url: `https://${brand}.example.com`, competitor: brand, opened: true }))

  return renderTiktokRound(<CompetitorsSection />, {
    data: { competitors: makeStudy(study), web: { ...web, pages: [...web.pages, ...brandPages] } },
    competitors,
  })
}

function renderWithoutPages(study: Partial<TiktokCompetitorsStudy> = {}, competitors: Competitor[] = []) {
  const { web } = makeTiktokRoundData()

  return renderTiktokRound(<CompetitorsSection />, {
    data: { competitors: makeStudy(study), web: { ...web, pages: [] } },
    competitors,
  })
}

function findRow(tableName: string, text: string) {
  const table = screen.getByRole('table', { name: tableName })

  return within(table).getByText(text).closest('tr') as HTMLElement
}

const brandOnTiktok = {
  brand: 'Acme',
  status: TiktokBrandStatus.PUBLISHED_CASE,
  address: '@acme',
  whatItDoes: 'posts demos',
  numbers: '2 mi views',
  declaredBy: 'Acme',
  searchedIn: 'acme.com',
  evidences: [makeTiktokWebEvidence({ statement: 'case told by the agency' })],
}

describe('competitors on TikTok', () => {
  it('warns that brands may be missing only when the competitors did not load', () => {
    const { unmount } = renderChapter()

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    unmount()

    renderTiktokRound(<CompetitorsSection />, { data: { competitors: makeStudy() }, hasCompetitorsError: true })

    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível carregar os concorrentes do projeto')
  })

  it('says a round without script version did not collect the TikTok of the competitors and keeps the table', () => {
    renderChapter({ onTikTok: [brandOnTiktok] })

    expect(screen.getByText('esta rodada não coletou o TikTok dos concorrentes')).toBeInTheDocument()
    expect(findRow('Concorrentes no TikTok', 'Acme')).toBeInTheDocument()
  })

  it('does not say the TikTok of the competitors went uncollected on a round of script version 2', () => {
    renderTiktokRound(<CompetitorsSection />, {
      data: { scriptVersion: 2, competitors: makeStudy({ onTikTok: [brandOnTiktok] }) },
    })

    expect(screen.queryByText('esta rodada não coletou o TikTok dos concorrentes')).not.toBeInTheDocument()
    expect(findRow('Concorrentes no TikTok', 'Acme')).toBeInTheDocument()
  })

  it('keeps the part titles and notes free of counts and claims the study did not make', () => {
    renderChapter({}, [makeCompetitor('Ghost')])

    expect(screen.getByRole('heading', { name: 'Fichas dos concorrentes' })).toBeInTheDocument()
    expect(screen.getByText(/contam sobre as marcas\./)).toBeInTheDocument()
    expect(screen.getByText('Mostra que a queixa existe, não quantas vezes acontece.')).toBeInTheDocument()
    expect(screen.queryByText(/Certeza média|amostras pequenas/)).not.toBeInTheDocument()
  })

  it('shows what each brand does and opens its source', async () => {
    renderChapter({ onTikTok: [brandOnTiktok] })

    const row = findRow('Concorrentes no TikTok', 'Acme')
    expect(within(row).getByText('caso publicado')).toBeInTheDocument()
    expect(within(row).getByText('posts demos')).toBeInTheDocument()
    expect(within(row).getByText('declarou: Acme')).toBeInTheDocument()
    expect(screen.queryByText('case told by the agency')).not.toBeInTheDocument()

    await userEvent.click(within(row).getByRole('button', { name: 'Fonte de Acme' }))

    expect(screen.getByText('case told by the agency')).toBeInTheDocument()
  })

  it('keeps an approved competitor without any finding, with the pages searched', () => {
    renderChapter({}, [makeCompetitor('Ghost'), makeCompetitor('Wrong', { incorrect: true })], ['Ghost'])

    const row = findRow('Concorrentes no TikTok', 'Ghost')
    expect(within(row).getByText('não achado')).toBeInTheDocument()
    expect(within(row).getByText('não achado nas páginas abertas')).toBeInTheDocument()
    expect(within(row).getByText(/https:\/\/Ghost\.example\.com/)).toBeInTheDocument()
    expect(screen.queryByText('Wrong')).not.toBeInTheDocument()
  })

  it('says a brand without an opened page was not collected, not that nothing was found', () => {
    renderChapter({}, [makeCompetitor('Ghost')])

    for (const table of ['Concorrentes no TikTok', 'Fichas dos concorrentes', 'Concorrentes no Brasil']) {
      const row = findRow(table, 'Ghost')

      expect(within(row).getAllByText('não coletado: nenhuma página aberta').length).toBeGreaterThan(0)
      expect(within(row).queryByText(/não achado/)).not.toBeInTheDocument()
    }
    expect(within(findRow('Concorrentes no TikTok', 'Ghost')).getByText('não coletado')).toBeInTheDocument()
  })

  const recordedNotFound = {
    ...brandOnTiktok,
    brand: 'Ghost',
    status: TiktokBrandStatus.NOT_FOUND,
    whatItDoes: null,
    searchedIn: 'job and creator portfolios',
  }
  const tables = ['Concorrentes no TikTok', 'Anúncios vistos na Europa']

  it('keeps what the study recorded as not found when no opened page carries the brand name', () => {
    renderChapter({ onTikTok: [recordedNotFound] }, [makeCompetitor('Ghost')])

    for (const table of tables) {
      const row = findRow(table, 'Ghost')

      expect(within(row).getByText('não achado nas páginas abertas')).toBeInTheDocument()
      expect(within(row).queryByText('não coletado: nenhuma página aberta')).not.toBeInTheDocument()
    }
    expect(within(findRow('Concorrentes no TikTok', 'Ghost')).getByText('não achado')).toBeInTheDocument()
  })

  it('says a recorded not found was not collected when no page was opened at all', () => {
    renderWithoutPages({ onTikTok: [recordedNotFound] }, [makeCompetitor('Ghost')])

    for (const table of tables) {
      const row = findRow(table, 'Ghost')

      expect(within(row).getByText('não coletado: nenhuma página aberta')).toBeInTheDocument()
      expect(within(row).queryByText(/não achado/)).not.toBeInTheDocument()
    }
    expect(within(findRow('Concorrentes no TikTok', 'Ghost')).getByText('não coletado')).toBeInTheDocument()
  })

  it('says an unrecorded brand without an opened page was not collected while other pages were read', () => {
    renderChapter({}, [makeCompetitor('Ghost')])

    for (const table of tables) {
      const row = findRow(table, 'Ghost')

      expect(within(row).getAllByText('não coletado: nenhuma página aberta').length).toBeGreaterThan(0)
      expect(within(row).queryByText(/não achado/)).not.toBeInTheDocument()
    }
  })

  it('says it was not collected when no page was opened and there is no brand', () => {
    renderWithoutPages()

    expect(screen.getAllByText('não coletado: nenhuma página aberta').length).toBeGreaterThan(1)
    expect(screen.queryByText('não achado nas páginas abertas')).not.toBeInTheDocument()
    expect(screen.queryByText('nenhuma crítica vista em 3 marcas')).not.toBeInTheDocument()
  })

  it('says nothing was found when there is no brand at all', () => {
    renderChapter()

    expect(screen.getAllByText('não achado nas páginas abertas').length).toBeGreaterThan(1)
  })
})

const sheet = {
  name: 'Acme',
  summary: { promise: 'notes by itself', portuguese: 'yes, on the site', price: 'US$ 10' },
  priceNote: 'two sources disagree',
  certainty: 'Certeza média.',
  unknown: 'churn',
  promise: [makeTiktokWebEvidence({ statement: 'never take notes again' })],
  audience: [],
  portuguese: [],
  prices: [
    makeTiktokWebEvidence({ statement: 'US$ 10 a month', publishedAt: '2026-01-10' }),
    makeTiktokWebEvidence({ statement: 'US$ 12 a month', publishedAt: '2026-06-10' }),
  ],
  proofs: [],
  praises: [],
  complaints: [],
  acquisition: [makeTiktokWebEvidence({ statement: 'has an affiliate program' })],
}

describe('competitor sheets', () => {
  it('opens a sheet with both prices and the blocks with nothing found', async () => {
    renderChapter({ sheets: [sheet] }, [], ['Acme'])

    const row = findRow('Fichas dos concorrentes', 'notes by itself')
    await userEvent.click(within(row).getByRole('button', { name: 'Ficha de Acme' }))

    expect(screen.getByText('US$ 10 a month')).toBeInTheDocument()
    expect(screen.getByText('US$ 12 a month')).toBeInTheDocument()
    expect(screen.getByText('two sources disagree')).toBeInTheDocument()
    expect(screen.getByText('has an affiliate program')).toBeInTheDocument()
    const audience = screen.getByRole('region', { name: 'Acme: Para quem fala' })
    expect(within(audience).getByText('não achado nas páginas abertas')).toBeInTheDocument()
    const detail = audience.closest('tr') as HTMLElement
    expect(within(detail).getAllByText('Procurado em: https://Acme.example.com')).toHaveLength(1)
  })

  it('says the price was not seen and keeps a brand without sheet', async () => {
    renderChapter({ sheets: [{ ...sheet, summary: { ...sheet.summary, price: '' }, prices: [] }] }, [
      makeCompetitor('Ghost'),
    ], ['Ghost'])

    const ghost = findRow('Fichas dos concorrentes', 'Ghost')
    expect(within(ghost).getAllByText('não achado nas páginas abertas')).toHaveLength(2)
    expect(within(ghost).getByText('preço não visto')).toBeInTheDocument()

    await userEvent.click(within(ghost).getByRole('button', { name: 'Ficha de Ghost' }))
    const sheets = screen.getByRole('table', { name: 'Fichas dos concorrentes' })
    expect(within(sheets).getByText(/https:\/\/Ghost\.example\.com/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Ficha de Acme' }))
    const prices = screen.getByRole('region', { name: 'Acme: Preços' })
    expect(within(prices).getByText('preço não visto')).toBeInTheDocument()
  })
})

function makePromise(promise: string, reach: TiktokPromiseReach, brands: string[] = ['Acme']) {
  return { promise, reach, brands, evidences: [makeTiktokWebEvidence({ statement: `read about ${promise}` })] }
}

function makeSheet(overrides: Partial<TiktokCompetitorSheet>): TiktokCompetitorSheet {
  return {
    name: 'Acme',
    summary: { promise: 'short notes', portuguese: 'yes', price: '10' },
    priceNote: null,
    certainty: 'média',
    unknown: 'nothing',
    promise: [],
    audience: [],
    portuguese: [],
    prices: [],
    proofs: [],
    praises: [],
    complaints: [],
    acquisition: [],
    ...overrides,
  }
}

const openedPage = { url: 'https://acme.com/pricing', competitor: 'Acme', opened: true, readAt: '2026-12-01' }

describe('promise map', () => {
  it('groups the promises by reach and opens the source', async () => {
    const promises = [1, 2, 3, 4, 5, 6].map((index) => makePromise(`promise ${index}`, TiktokPromiseReach.ALL))
    renderChapter({ promises })

    const card = screen.getByRole('region', { name: 'Todos prometem' })
    expect(within(card).queryByText('promise 6')).not.toBeInTheDocument()

    await userEvent.click(within(card).getByRole('button', { name: 'ver mais 1' }))
    expect(within(card).getByText('promise 6')).toBeInTheDocument()

    await userEvent.click(within(card).getAllByText('fonte')[0])
    expect(within(card).getByText('read about promise 1')).toBeVisible()
  })

  it('says which cards are empty and where the missing promises were looked for', async () => {
    renderTiktokRound(<CompetitorsSection />, {
      data: {
        competitors: makeStudy(),
        web: {
          pages: [openedPage, { ...openedPage, url: 'https://acme.com/blocked', opened: false }],
          searches: [],
          notSearched: [],
        },
      },
    })

    const only = screen.getByRole('region', { name: 'Só um promete' })
    expect(within(only).getByText('não achado nas páginas abertas')).toBeInTheDocument()
    const none = screen.getByRole('region', { name: 'Não achado em nenhum' })
    expect(within(none).getByText('não achado nas páginas abertas.')).toBeInTheDocument()
    expect(within(none).getByText('acme.com (/pricing)')).not.toBeVisible()
    await userEvent.click(within(none).getByText('ver páginas abertas'))
    expect(within(none).getByText('acme.com (/pricing)')).toBeVisible()
    expect(within(none).queryByText(/blocked/)).not.toBeInTheDocument()
  })

  it('groups the opened pages by domain and dates them by what was read on them', () => {
    const home = { ...openedPage, url: 'https://www.acme.com/' }
    const read = makeTiktokWebEvidence({ url: openedPage.url, readAt: '2026-12-24' })

    renderTiktokRound(<CompetitorsSection />, {
      data: {
        competitors: makeStudy({ sheets: [makeSheet({ prices: [read] })] }),
        web: { pages: [home, openedPage], searches: [], notSearched: [] },
      },
    })

    const none = screen.getByRole('region', { name: 'Não achado em nenhum' })
    expect(within(none).getByText('acme.com (/, /pricing)')).toBeInTheDocument()
    expect(within(none).getByText('Lidas em 24/12/2026.')).toBeInTheDocument()
  })
})

function makeClaim(text: string) {
  const evidence = makeTiktokWebEvidence({ url: 'https://acme.com/br', statement: 'seen on the Brazilian page' })

  return { text, evidences: [evidence] }
}

const brazilRow = {
  name: 'Acme',
  site: makeClaim('site in Portuguese'),
  priceInReais: makeClaim('R$ 50'),
  transcription: makeClaim('transcribes'),
  support: makeClaim('email only'),
  brazilianCustomer: makeClaim('one school'),
}

describe('competitors in Brazil', () => {
  it('shows the row and each source once', async () => {
    renderChapter({ brazil: [brazilRow] })

    const row = findRow('Concorrentes no Brasil', 'Acme')
    expect(within(row).getByText('R$ 50')).toBeInTheDocument()

    await userEvent.click(within(row).getByRole('button', { name: 'Fontes de Acme no Brasil' }))

    expect(screen.getAllByText('seen on the Brazilian page')).toHaveLength(1)
  })

  it('says when the pages were read', () => {
    renderChapter({ brazil: [brazilRow] })

    expect(screen.getByText(/lido em 24\/12\/2026; o link de cada marca/)).toBeInTheDocument()
  })

  it('says the span when the pages were read on different days', () => {
    const earlier = makeTiktokWebEvidence({ url: 'https://acme.com/precos', readAt: '2026-12-20' })

    renderChapter({ brazil: [{ ...brazilRow, priceInReais: { text: 'R$ 50', evidences: [earlier] } }] })

    expect(screen.getByText(/lido entre 20\/12\/2026 e 24\/12\/2026;/)).toBeInTheDocument()
  })

  it('says where it was looked for when one column has no data', async () => {
    renderChapter({ brazil: [{ ...brazilRow, support: { text: '', evidences: [] } }] })

    const row = findRow('Concorrentes no Brasil', 'Acme')
    await userEvent.click(within(row).getByRole('button', { name: 'Fontes de Acme no Brasil' }))

    expect(screen.getByText('Onde se procurou:')).toBeInTheDocument()
  })

  it('keeps a brand without data for Brazil', () => {
    renderChapter({}, [makeCompetitor('Ghost')], ['Ghost'])

    const row = findRow('Concorrentes no Brasil', 'Ghost')
    expect(within(row).getAllByText('não achado nas páginas abertas')).toHaveLength(5)
  })
})

describe('repeated criticisms', () => {
  const criticism = { strength: 'forte', evidences: [makeTiktokWebEvidence({ statement: 'bad audio' })] }

  it('lists only what three brands share', () => {
    renderChapter({
      criticisms: [
        { ...criticism, criticism: 'shared by three', brands: ['Acme', 'Beta', 'Gama'] },
        { ...criticism, criticism: 'same brand twice', brands: ['Acme', 'acme', 'Beta'] },
      ],
    })

    expect(screen.getByText('shared by three')).toBeInTheDocument()
    expect(screen.getByText('lida sobre 3 marcas: Acme, Beta, Gama')).toBeInTheDocument()
    expect(screen.queryByText(/forte/)).not.toBeInTheDocument()
    expect(screen.queryByText('same brand twice')).not.toBeInTheDocument()
  })

  it('says how many sources were seen only in the search', () => {
    const evidences = [
      makeTiktokWebEvidence({ warnings: [TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH] }),
      makeTiktokWebEvidence({ url: 'https://example.com/opened' }),
    ]

    renderChapter({
      criticisms: [{ ...criticism, evidences, criticism: 'shared by three', brands: ['Acme', 'Beta', 'Gama'] }],
    })

    expect(screen.getByText('visto só na busca: 1 de 2 fontes')).toBeInTheDocument()
  })

  it('says nothing about the search when every source was opened', () => {
    renderChapter({ criticisms: [{ ...criticism, criticism: 'shared by three', brands: ['Acme', 'Beta', 'Gama'] }] })

    expect(screen.queryByText(/visto só na busca/)).not.toBeInTheDocument()
  })

  it('says no criticism was seen in three brands', () => {
    renderChapter()

    expect(screen.getByText('nenhuma crítica vista em 3 marcas')).toBeInTheDocument()
  })
})

describe('competitor ads seen in Europe', () => {
  const ad = makeTiktokCompetitorAd({
    advertiser: 'Acme',
    opening: 'Stop taking notes',
    evidence: makeTiktokAnnotationEvidence({ url: 'https://library.tiktok.com/ad/1', example: true }),
  })

  it('shows each ad with its opening, format, theme and a link that may be gone', async () => {
    renderChapter({ ads: [ad], onTikTok: [{ ...brandOnTiktok, address: 'https://tiktok.com/@acme' }] }, [
      makeCompetitor('Acme', { role: CompetitorRole.SECONDARY }),
    ])

    const row = findRow('Anúncios vistos na Europa', 'Acme')
    expect(within(row).getByText('secundário')).toBeInTheDocument()
    expect(within(row).getByText('“Stop taking notes”')).toBeInTheDocument()
    expect(within(row).getByText(/vídeo, demonstração.*informal.*meeting notes/)).toBeInTheDocument()
    expect(within(row).queryByText(/visto em 20\/12\/2026/)).not.toBeInTheDocument()
    expect(within(row).getByText('exemplo')).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: 'https://tiktok.com/@acme' })).toBeInTheDocument()
    expect(within(row).getByText('posts demos')).toBeInTheDocument()
    expect(screen.getByText('anúncios de exemplo, para mostrar o formato da tabela.')).toBeInTheDocument()

    const link = within(row).getByRole('link', { name: 'ver anúncio (pode ter saído do ar)' })
    expect(link).toHaveAttribute('href', 'https://library.tiktok.com/ad/1')
    await userEvent.click(link)
    expect(screen.queryByText(/Onde foi procurado/)).not.toBeInTheDocument()

    await userEvent.click(within(row).getByRole('button', { name: 'Detalhe de Acme' }))
    expect(screen.getByText(/Onde foi procurado: acme\.com/)).toBeInTheDocument()
    expect(screen.getByText(/visto em 20\/12\/2026/)).toBeInTheDocument()
  })

  it('shows the call to action only when it was noted', () => {
    const noted = { ...ad, id: 'noted', opening: 'Noted', callToAction: TiktokCallToAction.FREE_TRIAL }
    const unnoted = { ...ad, id: 'unnoted', opening: 'Unnoted', callToAction: { other: 'não anotada' } }
    renderChapter({ ads: [noted, unnoted] }, [makeCompetitor('Acme')])

    const row = findRow('Anúncios vistos na Europa', 'Acme')

    expect(within(row).getByText(/chamada: testar grátis/)).toBeInTheDocument()
    expect(within(row).queryByText(/não anotada/)).not.toBeInTheDocument()
  })

  it('does not say a found brand was not found when what it does is unknown', () => {
    renderChapter({ onTikTok: [{ ...brandOnTiktok, whatItDoes: null }] })

    const row = findRow('Anúncios vistos na Europa', 'Acme')

    expect(within(row).getByText('não informado')).toBeInTheDocument()
    expect(within(row).queryByText('não achado nas páginas abertas')).not.toBeInTheDocument()
  })

  it('says there is no opening written down in an ad without one', () => {
    renderChapter({ ads: [makeTiktokCompetitorAd({ advertiser: 'Acme', opening: '' })] })

    const row = findRow('Anúncios vistos na Europa', 'Acme')

    expect(within(row).getByText('sem abertura anotada')).toBeInTheDocument()
  })

  it('keeps a competitor without ads or findings and says why', () => {
    renderTiktokRound(<CompetitorsSection />, {
      data: {
        competitors: makeStudy(),
        web: {
          ...makeTiktokRoundData().web,
          pages: [{ url: 'https://ghost.example.com', competitor: 'Ghost', opened: true }],
        },
        queries: [
          {
            number: 23,
            status: TiktokQueryStatus.NOT_SEEN,
            reason: 'não coletado: o Brasil não aparece nesta ferramenta',
          },
        ],
      },
      competitors: [makeCompetitor('Ghost')],
    })

    const row = findRow('Anúncios vistos na Europa', 'Ghost')
    expect(within(row).getByText('não coletado: o Brasil não aparece nesta ferramenta')).toBeInTheDocument()
    expect(within(row).getByText('não achado nas páginas abertas')).toBeInTheDocument()
    expect(within(row).getByText(`procurado, não achado nas páginas abertas`)).toBeInTheDocument()
    expect(screen.queryByText(/anúncios de exemplo/)).not.toBeInTheDocument()
  })
})
