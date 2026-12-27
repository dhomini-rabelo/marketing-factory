import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  TiktokEvidenceMarket,
  TiktokGapMissing,
  TiktokMarket,
  TiktokTestOrigin,
  TiktokTone,
  TiktokVideoGroup,
  type TiktokAd,
  type TiktokCreator,
  type TiktokCrossReadingRow,
  type TiktokDescribedVideo,
  type TiktokGap,
  type TiktokOpportunitiesStudy,
  type TiktokPagesStudy,
  type TiktokSuggestion,
  type TiktokTestSuggestion,
  type TiktokWebResearch,
} from '@/api/models/tiktok-round-data'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import {
  makeTiktokAd,
  makeTiktokAnnotationEvidence,
  makeTiktokContentSheet,
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokVideoSearch,
  makeTiktokCreator,
  makeTiktokDescribedVideo,
  makeTiktokRoundData,
  makeTiktokWebEvidence,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { OpportunitiesSection } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-section'
import { ItemQuote } from '@/pages/channel/tiktok/components/shared/item-quote'
import { makeInsidePages } from '@/pages/channel/tiktok/utils/__tests__/inside-pages'
import { listAnnotatedItems } from '@/pages/channel/tiktok/utils/annotated-items'

function makeRow(overrides: Partial<TiktokCrossReadingRow> = {}): TiktokCrossReadingRow {
  return {
    id: 'row-1',
    pain: 'forgetting what was agreed',
    market: TiktokMarket.BRAZIL,
    customers: {
      text: 'people forget',
      evidences: [makeTiktokWebEvidence({ statement: 'i always forget' })],
    },
    promisedBy: {
      text: 'two tools promise',
      evidences: [makeTiktokWebEvidence({ sourceName: 'promise page' })],
    },
    criticized: {
      text: 'one tool is criticized',
      evidences: [makeTiktokWebEvidence({ sourceName: 'review page' })],
    },
    contentTheme: 'meeting notes',
    suggests: 'record the next step',
    doesNotProve: 'that people would pay',
    ...overrides,
  }
}

function makeAdAbout(theme: string, overrides: Partial<TiktokAd> = {}): TiktokAd {
  return makeTiktokAd({
    sheet: makeTiktokContentSheet({
      theme: { ...makeTiktokContentSheet().theme, text: theme },
    }),
    ...overrides,
  })
}

function makeGap(overrides: Partial<TiktokGap> = {}): TiktokGap {
  return {
    id: 'gap-1',
    crossReadingId: 'row-1',
    title: 'nobody promises the next step',
    pain: 'forgetting what was agreed',
    missing: TiktokGapMissing.PROMISE,
    searchedIn: 'competitor pages',
    wouldConfirm: 'a test video',
    whoCanCheck: 'the marketing team',
    ...overrides,
  }
}

type RenderOpportunitiesOptions = {
  opportunities?: Partial<TiktokOpportunitiesStudy>
  ads?: TiktokAd[]
  describedVideos?: TiktokDescribedVideo[]
  openedPages?: TiktokWebResearch['pages']
  fromTool?: TiktokCreator[]
  tiktokPages?: TiktokPagesStudy
}

function renderOpportunities({
  opportunities,
  ads = [],
  describedVideos = [],
  openedPages,
  fromTool = [],
  tiktokPages,
}: RenderOpportunitiesOptions = {}) {
  const base = makeTiktokRoundData()

  return renderTiktokRound(<OpportunitiesSection />, {
    data: {
      ...(tiktokPages ? { scriptVersion: 2 as const, tiktokPages } : {}),
      summary: base.summary,
      web: { ...base.web, pages: openedPages ?? base.web.pages },
      content: { ...base.content, ads, describedVideos },
      creators: { ...base.creators, fromTool },
      opportunities: {
        ...base.opportunities,
        crossReading: [makeRow()],
        gaps: [],
        formats: base.opportunities.formats.map((format) => ({
          ...format,
          conclusionId: base.summary.conclusions[0].id,
        })),
        ...opportunities,
      },
    },
  })
}

function readMarket(label: string) {
  return within(screen.getByRole('region', { name: `Leitura cruzada: ${label}` }))
}

describe('opportunities chapter: cross reading', () => {
  it('counts the annotated items about each pain, in separate rows for each market', () => {
    renderOpportunities({
      opportunities: {
        crossReading: [
          makeRow(),
          makeRow({
            id: 'row-2',
            pain: 'writing minutes',
            contentTheme: 'minutes',
            market: TiktokMarket.ABROAD,
          }),
        ],
      },
      ads: [
        makeAdAbout('meeting notes'),
        makeAdAbout('pricing'),
        makeAdAbout('pricing', { market: TiktokMarket.ABROAD }),
        makeAdAbout('pricing', { market: TiktokMarket.ABROAD }),
      ],
    })

    const brazil = readMarket('Brasil')
    const abroad = readMarket('Exterior')
    expect(brazil.getByRole('row', { name: /forgetting what was agreed/ })).toHaveTextContent('1 de 2 itens anotados')
    expect(brazil.queryByText('writing minutes')).not.toBeInTheDocument()
    expect(abroad.getByRole('row', { name: /writing minutes/ })).toHaveTextContent('não apareceu nos 2 itens anotados')
    expect(screen.getByText(/não prova que faltem vídeos no TikTok/)).toBeInTheDocument()
  })

  it('opens a row with the source of each side, what it suggests and what it does not prove', async () => {
    renderOpportunities()

    const brazil = readMarket('Brasil')
    await userEvent.click(
      brazil.getByRole('button', {
        name: 'Ver as frases: forgetting what was agreed',
      }),
    )

    expect(brazil.getByText('i always forget')).toBeInTheDocument()
    expect(brazil.getByRole('link', { name: 'promise page' })).toHaveAttribute(
      'href',
      expect.stringContaining('https://'),
    )
    expect(brazil.getByRole('link', { name: 'review page' })).toHaveAttribute(
      'href',
      expect.stringContaining('https://'),
    )
    expect(brazil.getByText('record the next step')).toBeInTheDocument()
    expect(brazil.getByText('that people would pay')).toBeInTheDocument()
  })

  it('says the content was not collected in a market without annotated items', () => {
    renderOpportunities()

    expect(readMarket('Brasil').getByRole('row', { name: /forgetting/ })).toHaveTextContent('não coletado')
    expect(readMarket('Exterior').getByText('não achado nas páginas abertas')).toBeInTheDocument()
  })

  it('does not put a foreign voice where no brazilian one was found', async () => {
    renderOpportunities({
      opportunities: {
        crossReading: [
          makeRow({
            customers: {
              text: 'people abroad forget',
              evidences: [
                makeTiktokWebEvidence({
                  statement: 'i forget',
                  market: TiktokEvidenceMarket.ABROAD,
                }),
              ],
            },
          }),
        ],
      },
    })

    const brazil = readMarket('Brasil')
    await userEvent.click(brazil.getByRole('button', { name: /Ver as frases/ }))

    expect(brazil.getAllByText('sem frase brasileira achada')).toHaveLength(2)
    expect(brazil.queryByText('people abroad forget')).not.toBeInTheDocument()
    expect(brazil.queryByText('i forget')).not.toBeInTheDocument()
  })

  it('says nothing was collected for the Brazilian quotes when no page was opened', () => {
    renderOpportunities({
      openedPages: [],
      opportunities: { crossReading: [makeRow({ customers: { text: 'people abroad forget', evidences: [] } })] },
    })

    const brazil = readMarket('Brasil')

    expect(brazil.getByText('não coletado: nenhuma página aberta')).toBeInTheDocument()
    expect(brazil.queryByText('sem frase brasileira achada')).not.toBeInTheDocument()
  })

  it('reaches all 8 rows of a market', async () => {
    renderOpportunities({
      opportunities: {
        crossReading: Array.from({ length: 8 }, (_, index) =>
          makeRow({ id: `row-${index}`, pain: `pain ${index + 1}` }),
        ),
      },
    })

    const brazil = readMarket('Brasil')
    expect(brazil.queryByText('pain 8')).not.toBeInTheDocument()

    await userEvent.click(brazil.getByRole('button', { name: 'ver mais 3' }))

    expect(brazil.getByText('pain 8')).toBeInTheDocument()
  })

  it('marks the content count as an example when the annotated items are examples', () => {
    renderOpportunities({
      ads: [
        makeAdAbout('meeting notes', {
          evidence: makeTiktokAnnotationEvidence({ example: true }),
        }),
      ],
    })

    expect(screen.getByText('Os anúncios e vídeos anotados são de exemplo.')).toBeInTheDocument()
  })
})

describe('opportunities chapter: empty spaces', () => {
  it('offers a shortcut to each part of the chapter', () => {
    renderOpportunities()

    const shortcuts = within(screen.getByRole('navigation', { name: 'Partes do capítulo' }))
    expect(shortcuts.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Leitura cruzada',
      'Espaços vazios',
      'Sugestões e testes',
    ])
  })

  it('shows what is missing, the pain of the linked row and how to check the hypothesis', () => {
    renderOpportunities({
      opportunities: {
        gaps: [
          makeGap(),
          makeGap({
            id: 'gap-2',
            title: 'no video about it',
            missing: TiktokGapMissing.CONTENT,
          }),
        ],
      },
      ads: [makeAdAbout('pricing')],
    })

    const promise = screen.getByRole('article', {
      name: 'nobody promises the next step',
    })
    expect(promise).toHaveTextContent('falta promessa')
    expect(promise).toHaveTextContent('Dorforgetting what was agreed · Brasil')
    expect(promise).toHaveTextContent('Onde foi procuradocompetitor pages')
    expect(promise).toHaveTextContent('O que confirmariaa test video')
    expect(promise).toHaveTextContent('Quem pode conferirthe marketing team')
    const content = screen.getByRole('article', { name: 'no video about it' })
    expect(content).toHaveTextContent('falta conteúdo')
    expect(screen.getByText(/ainda não confirmadas no TikTok/)).not.toHaveTextContent('fonte real')
    expect(screen.getByText(/ainda não confirmadas no TikTok/).textContent).toBe(
      'hipóteses, ainda não confirmadas no TikTok.',
    )
    expect(screen.getAllByText(/hipóteses/)).toHaveLength(1)
    expect(promise).toHaveTextContent('fonte real')
    expect(content).not.toHaveTextContent('fonte real')
    expect(content).toHaveTextContent(
      'Base: itens anotados nas ferramentas do TikTok: não apareceu no único item anotado',
    )
    expect(content).not.toHaveTextContent('inventados')
  })

  it('marks the base of a content space as an example when the annotated items are examples', () => {
    renderOpportunities({
      opportunities: { gaps: [makeGap({ missing: TiktokGapMissing.CONTENT })] },
      ads: [makeAdAbout('pricing', { evidence: makeTiktokAnnotationEvidence({ example: true }) })],
    })

    expect(screen.getByRole('article', { name: 'nobody promises the next step' })).toHaveTextContent(
      'exemplo itens anotados inventados.',
    )
  })

  it('hides the content spaces of a market whose content was not annotated and says so', () => {
    renderOpportunities({
      opportunities: {
        crossReading: [makeRow(), makeRow({ id: 'row-2', market: TiktokMarket.ABROAD })],
        gaps: [
          makeGap({
            title: 'brazil content',
            missing: TiktokGapMissing.CONTENT,
          }),
          makeGap({
            id: 'gap-2',
            title: 'abroad content',
            crossReadingId: 'row-2',
            missing: TiktokGapMissing.CONTENT,
          }),
          makeGap({
            id: 'gap-3',
            title: 'abroad promise',
            crossReadingId: 'row-2',
          }),
        ],
      },
      ads: [makeAdAbout('pricing')],
    })

    expect(screen.getByRole('article', { name: 'brazil content' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'abroad promise' })).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: 'abroad content' })).not.toBeInTheDocument()
    expect(
      screen.getByText(
        'Exterior: 1 espaço de conteúdo não aparece: os anúncios e vídeos deste mercado não foram anotados',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByText(/^Brasil: \d+ espaço/)).not.toBeInTheDocument()
  })

  it('says that no empty space was found instead of hiding the part', () => {
    renderOpportunities()

    expect(screen.getByRole('heading', { name: 'Espaços vazios' })).toBeInTheDocument()
    expect(screen.getByText('nenhum espaço vazio achado nas páginas abertas')).toBeInTheDocument()
  })

  it('says the web was not collected when no page was opened', () => {
    renderOpportunities({ opportunities: { crossReading: [] }, openedPages: [] })

    expect(readMarket('Brasil').getByText('não coletado: nenhuma página aberta')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Espaços vazios' }).closest('div[id]')).toHaveTextContent(
      'não coletado: nenhuma página aberta',
    )
    expect(screen.queryByText(/achado nas páginas abertas/)).not.toBeInTheDocument()
  })
})

function makeSuggestion(title: string, overrides: Partial<TiktokSuggestion> = {}): TiktokSuggestion {
  return {
    title,
    reason: `reason of ${title}`,
    proof: `proof of ${title}`,
    conclusionId: 'unknown',
    evidence: makeTiktokAnnotationEvidence(),
    ...overrides,
  }
}

function makeTest(formatTitle: string, overrides: Partial<TiktokTestSuggestion> = {}): TiktokTestSuggestion {
  return {
    title: `test of ${formatTitle}`,
    formatTitle,
    format: 'vertical screen recording',
    theme: 'meeting notes',
    tone: TiktokTone.INFORMAL,
    openingExample: 'You left the meeting. What now?',
    inspiredByIds: [],
    publications: 3,
    metric: 'saves',
    unknown: 'whether it works in Brazil',
    from: { type: TiktokTestOrigin.PAIN, id: 'row-1' },
    accountHistory: null,
    evidence: makeTiktokAnnotationEvidence(),
    ...overrides,
  }
}

function readCard(title: string) {
  return screen.getByRole('article', { name: title })
}

function makeSavedPagesAbout(theme: string, country: string): TiktokPagesStudy {
  return makeInsidePages([
    { country, sheet: makeTiktokContentSheet({ theme: { ...makeTiktokContentSheet().theme, text: theme } }) },
  ])
}

describe('opportunities chapter: videos of the saved pages', () => {
  const contentGap = makeGap({ title: 'no video about it', missing: TiktokGapMissing.CONTENT })

  it('counts the theme of a Brazilian video and shows the content space', () => {
    renderOpportunities({
      opportunities: { gaps: [contentGap] },
      tiktokPages: makeSavedPagesAbout(makeRow().contentTheme ?? '', 'BR'),
    })

    expect(readMarket('Brasil').getByText('1 de 1 item anotado')).toBeInTheDocument()
    const content = screen.getByRole('article', { name: 'no video about it' })
    expect(content).toHaveTextContent('Base: itens anotados no TikTok: 1 de 1 item anotado')
    expect(content).not.toHaveTextContent('ferramentas')
  })

  it('keeps the content space hidden when no video belongs to the market', () => {
    renderOpportunities({
      opportunities: { gaps: [contentGap] },
      tiktokPages: makeSavedPagesAbout('pricing', 'Portugal'),
    })

    expect(screen.queryByRole('article', { name: 'no video about it' })).not.toBeInTheDocument()
  })
})

describe('quote of an annotated item', () => {
  const [item] = listAnnotatedItems(
    makeTiktokRoundData({ content: { ...makeTiktokRoundData().content, ads: [makeTiktokAd()] } }),
    TiktokMarket.BRAZIL,
  )

  it('quotes the opening', () => {
    render(<ItemQuote item={{ ...item, opening: 'Ainda anotando?' }} />)

    expect(screen.getByText('“Ainda anotando?”')).toBeInTheDocument()
  })

  it('says that no opening was annotated instead of printing empty quotes', () => {
    render(<ItemQuote item={{ ...item, opening: '' }} />)

    expect(screen.getByText('sem abertura anotada')).toBeInTheDocument()
    expect(screen.queryByText('“”')).not.toBeInTheDocument()
  })
})

describe('opportunities chapter: suggestions and tests', () => {
  it('suggests up to 3 formats and 3 creators, each with reason, evidence and the conclusion it came from', () => {
    const conclusion = makeTiktokRoundData().summary.conclusions[0]
    const fromConclusion = { conclusionId: conclusion.id }
    const data = makeTiktokRoundData()

    renderTiktokRound(<OpportunitiesSection />, {
      data: {
        summary: { ...data.summary, conclusions: [{ ...conclusion, text: 'short videos win attention' }] },
        opportunities: {
          ...data.opportunities,
          formats: ['Vídeo', 'Carrossel', 'Imagem'].map((title) => makeSuggestion(title, fromConclusion)),
          creatorsToContact: ['@ana', '@bia', '@caio'].map((title) => makeSuggestion(title, fromConclusion)),
          tests: [],
        },
      },
    })

    expect(screen.getByText(/o que testar e quem procurar, pela rodada de/)).toBeInTheDocument()
    for (const title of ['Vídeo', 'Carrossel', 'Imagem']) {
      expect(readCard(title)).toHaveTextContent(`reason of ${title}`)
      expect(readCard(title)).toHaveTextContent(`proof of ${title}`)
      expect(readCard(title)).toHaveTextContent('visto em')
      expect(readCard(title)).toHaveTextContent('Saiu de: short videos win attention')
      expect(readCard(title)).toHaveTextContent('nenhum teste sugerido para este formato')
    }
    const creators = within(screen.getByRole('table', { name: 'Criador do Brasil para procurar' }))
    for (const handle of ['@ana', '@bia', '@caio']) {
      const row = creators.getByRole('row', { name: new RegExp(handle) })
      expect(row).toHaveTextContent(`reason of ${handle}`)
      expect(row).toHaveTextContent(`proof of ${handle}`)
      expect(row).toHaveTextContent('visto em')
      expect(row).toHaveTextContent('Saiu de: short videos win attention')
    }
    expect(screen.queryByText(/Menos de 3/)).not.toBeInTheDocument()
  })

  it('describes each test, the pain or empty space it came from and what inspired it', () => {
    renderOpportunities({
      opportunities: {
        formats: [makeSuggestion('Vídeo'), makeSuggestion('Carrossel')],
        gaps: [makeGap()],
        tests: [
          makeTest('Vídeo', { inspiredByIds: ['ad-a'] }),
          makeTest('Carrossel', { from: { type: TiktokTestOrigin.GAP, id: 'gap-1' } }),
        ],
      },
      ads: [makeAdAbout('meeting notes', { id: 'ad-a', opening: 'nobody wrote it down', advertiser: 'Noter' })],
    })

    const video = readCard('Vídeo')
    expect(video).toHaveTextContent('“You left the meeting. What now?”')
    expect(video).toHaveTextContent('Formatovertical screen recording')
    expect(video).toHaveTextContent('Temameeting notes')
    expect(video).toHaveTextContent('Tominformal')
    expect(video).toHaveTextContent('Publicações3')
    expect(video).toHaveTextContent('Compararsaves')
    expect(video).toHaveTextContent('Ainda não se sabewhether it works in Brazil')
    expect(video).toHaveTextContent('Dorforgetting what was agreed · Brasil')
    expect(video).toHaveTextContent('“nobody wrote it down”')
    expect(video).toHaveTextContent('Noter')
    expect(readCard('Carrossel')).toHaveTextContent('Espaço vazionobody promises the next step')
    expect(readCard('Carrossel')).toHaveTextContent('nenhum anúncio ou vídeo anotado')
    expect(screen.getByText(/Com 3 publicações por formato/)).toHaveTextContent('não é prova')
  })

  it('keeps a test that names no suggested format', () => {
    renderOpportunities({ opportunities: { formats: [], tests: [makeTest('Vídeo', { formatTitle: undefined })] } })

    expect(readCard('test of Vídeo')).toHaveTextContent('You left the meeting. What now?')
  })

  it('says why there are fewer than 3 suggestions', () => {
    renderOpportunities({
      opportunities: { formats: [makeSuggestion('Vídeo')], creatorsToContact: [makeSuggestion('@ana')], tests: [] },
      fromTool: [makeTiktokCreator()],
    })

    expect(
      screen.getByText('Menos de 3 formatos: a evidência desta rodada não sustenta mais que 1.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Menos de 3 criadores: a evidência desta rodada não sustenta mais que 1.'),
    ).toBeInTheDocument()
  })

  it('explains that no suggestion is sustained by the evidence', () => {
    renderOpportunities({
      opportunities: { formats: [], creatorsToContact: [], tests: [] },
      fromTool: [makeTiktokCreator()],
    })

    expect(
      screen.getByText('Nenhum formato sugerido: a evidência desta rodada não sustenta uma sugestão.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Nenhum criador do Brasil sugerido: a evidência desta rodada não sustenta uma sugestão.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('table', { name: 'Criador do Brasil para procurar' })).not.toBeInTheDocument()
  })

  it('says why the Brazilian creators were not searched instead of blaming the evidence', () => {
    const data = makeTiktokRoundData()

    renderTiktokRound(<OpportunitiesSection />, {
      data: {
        creators: { ...data.creators, fromTool: [makeTiktokCreator({ market: TiktokMarket.ABROAD })] },
        opportunities: { ...data.opportunities, creatorsToContact: [] },
        queries: [],
        notCollected: [{ item: 'TikTok One', reason: 'sem conta de anunciante' }],
      },
    })

    const notice = screen.getByText(/Nenhum criador do Brasil sugerido/)
    expect(notice).toHaveTextContent('Nenhum criador do Brasil sugerido: não coletado:')
    expect(notice).not.toHaveTextContent('não sustenta')
  })

  it.each([
    {
      source: 'a saved profile',
      pages: {
        profiles: [makeTiktokProfile({ owner: { creator: true }, account: '@criadora' })],
        searches: [],
      },
    },
    {
      source: 'a saved search',
      pages: { profiles: [], searches: [makeTiktokVideoSearch({ item: 19, brand: null })] },
    },
  ])('does not say that no Brazilian creator was found when $source has one', ({ pages }) => {
    renderOpportunities({
      opportunities: { formats: [], creatorsToContact: [], tests: [] },
      tiktokPages: makeTiktokPages({ ...pages, posts: [makeTiktokPost({ account: '@criadora' })] }),
    })

    expect(
      screen.getByText('Nenhum criador sugerido: a evidência desta rodada não sustenta uma sugestão.'),
    ).toBeInTheDocument()
    expect(screen.queryByText(/procurado, nada encontrado/)).not.toBeInTheDocument()
  })

  it('compares the new videos with each other when the account has no history', () => {
    renderOpportunities({
      opportunities: {
        formats: [makeSuggestion('Vídeo'), makeSuggestion('Carrossel')],
        tests: [makeTest('Vídeo'), makeTest('Carrossel', { accountHistory: 'two carousels, few saves' })],
      },
    })

    expect(screen.getByText(/Se a conta não tem histórico, compare os vídeos novos entre si/)).toBeInTheDocument()
    expect(readCard('Vídeo')).toHaveTextContent('Históricosem número próprio da conta')
    expect(readCard('Carrossel')).toHaveTextContent('Históricotwo carousels, few saves')
  })

  it('never turns a banned video into the inspiration of a test', () => {
    renderOpportunities({
      opportunities: {
        formats: [makeSuggestion('Vídeo')],
        tests: [makeTest('Vídeo', { inspiredByIds: ['banned-video', 'allowed-video'] })],
      },
      describedVideos: [
        makeTiktokDescribedVideo({ id: 'banned-video', opening: 'hidden ad', group: TiktokVideoGroup.BANNED }),
        makeTiktokDescribedVideo({ id: 'allowed-video', opening: 'open demo' }),
      ],
    })

    expect(readCard('Vídeo')).toHaveTextContent('“open demo”')
    expect(screen.queryByText(/hidden ad/)).not.toBeInTheDocument()
  })

  it('marks the invented items of the part as examples', () => {
    renderOpportunities({
      opportunities: {
        formats: [makeSuggestion('Vídeo', { evidence: makeTiktokAnnotationEvidence({ example: true }) })],
        tests: [],
      },
    })

    expect(screen.getByText('Os itens com o selo “exemplo” são inventados para mostrar a tela.')).toBeInTheDocument()
  })

  it('marks an invented inspiration and an invented test inside a real format', () => {
    renderOpportunities({
      opportunities: {
        formats: [makeSuggestion('Vídeo')],
        tests: [
          makeTest('Vídeo', {
            inspiredByIds: ['invented-ad', 'real-ad'],
            evidence: makeTiktokAnnotationEvidence({ example: true }),
          }),
        ],
      },
      ads: [
        makeAdAbout('meeting notes', {
          id: 'invented-ad',
          advertiser: 'Invented',
          evidence: makeTiktokAnnotationEvidence({ example: true }),
        }),
        makeAdAbout('meeting notes', { id: 'real-ad', advertiser: 'Real' }),
      ],
    })

    const card = within(readCard('Vídeo'))
    expect(card.getByText('Invented').parentElement).toHaveTextContent('exemplo')
    expect(card.getByText('Real').parentElement).not.toHaveTextContent('exemplo')
    expect(card.getByRole('heading', { name: /Teste para fazer/ }).parentElement).toHaveTextContent(/exemplo$/)
    expect(card.getAllByText('exemplo', { exact: true })).toHaveLength(2)
  })
})

describe('opportunities chapter of a round with saved pages: example warnings', () => {
  function renderAnnotated(examples: boolean[]) {
    renderOpportunities({
      opportunities: { gaps: [makeGap({ missing: TiktokGapMissing.CONTENT })] },
      ads: examples.map((example) =>
        makeAdAbout('pricing', { evidence: makeTiktokAnnotationEvidence({ example }) }),
      ),
      tiktokPages: makeTiktokPages({ insideVideos: [] }),
    })

    return screen.getByRole('article', { name: 'nobody promises the next step' })
  }

  it('says only part is invented when example and real items are together', () => {
    const gap = renderAnnotated([true, false])

    expect(screen.getByText('Parte dos anúncios e vídeos anotados é de exemplo.')).toBeInTheDocument()
    expect(screen.queryByText('Os anúncios e vídeos anotados são de exemplo.')).not.toBeInTheDocument()
    expect(gap).toHaveTextContent('exemplo parte dos itens anotados é inventada.')
    expect(gap).not.toHaveTextContent('itens anotados inventados')
  })

  it('keeps the warning about all of them when every item is an example', () => {
    const gap = renderAnnotated([true, true])

    expect(screen.getByText('Os anúncios e vídeos anotados são de exemplo.')).toBeInTheDocument()
    expect(gap).toHaveTextContent('exemplo itens anotados inventados.')
  })
})
