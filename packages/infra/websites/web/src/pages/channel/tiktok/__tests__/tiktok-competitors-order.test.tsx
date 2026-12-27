import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TiktokCertainty, TiktokMarket } from '@/api/models/tiktok-round-data'
import { makeMeasuredPages } from '@/pages/channel/tiktok/__tests__/measured-pages'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import {
  makeTiktokPost,
  makeTiktokRoundData,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { CompetitorsSection } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-section'

const QUESTION = 'Quem já disputa esse cliente?'
const SUMMARY =
  'Fora do TikTok: o que a web conta, 1 ficha, mapa de promessas, Brasil, 1 queixa repetida e anúncios na Europa'
const WEB_TITLES = [
  'No TikTok',
  'Fichas dos concorrentes',
  'Mapa de promessas',
  'No Brasil',
  'Queixas que se repetem em 3 ou mais marcas',
  'Anúncios vistos na Europa',
]

const competitorsStudy = {
  ...makeTiktokRoundData().competitors,
  opening: {
    question: QUESTION,
    answers: {
      [TiktokMarket.BRAZIL]: 'resposta do Brasil',
      [TiktokMarket.ABROAD]: 'resposta do exterior',
    },
    certainty: TiktokCertainty.MEDIUM,
    certaintyReason: 'poucas páginas',
    unknowns: [],
  },
  sheets: [
    {
      name: 'Acme',
      summary: { promise: 'anota a reunião', portuguese: 'sim', price: '10' },
      priceNote: null,
      certainty: 'média',
      unknown: 'nada',
      promise: [],
      audience: [],
      portuguese: [],
      prices: [],
      proofs: [],
      praises: [],
      complaints: [],
      acquisition: [],
    },
  ],
  criticisms: [
    { criticism: 'cobrança indevida', strength: 'média', brands: ['Acme', 'Beta', 'Gama'], evidences: [] },
    { criticism: 'robô visível', strength: 'média', brands: ['Acme', 'Beta'], evidences: [] },
  ],
}

function renderChapter(tiktokPages = makeMeasuredPages()) {
  return renderTiktokRound(<CompetitorsSection />, {
    data: { scriptVersion: 2, competitors: competitorsStudy, tiktokPages },
  })
}

function findHeading(name: string) {
  return screen.getByRole('heading', { name })
}

function findWebDetails() {
  return screen.getByText(SUMMARY).closest('details') as HTMLDetailsElement
}

function comesBefore(first: Node, second: Node): boolean {
  return Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)
}

function mockScroll() {
  const scrollIntoView = vi.fn()
  Element.prototype.scrollIntoView = scrollIntoView

  return scrollIntoView
}

describe('competitors chapter order with saved TikTok pages', () => {
  it('collapses what is outside TikTok under a summary counted from the round', () => {
    renderChapter()

    const details = findWebDetails()

    expect(details.open).toBe(false)
    for (const title of WEB_TITLES) expect(details).toContainElement(findHeading(title))
    expect(details).not.toContainElement(findHeading('Quem posta, semana a semana'))
    expect(details).not.toContainElement(findHeading('Marca por marca'))
    expect(details).not.toContainElement(screen.getByText(QUESTION))
  })

  it('starts on the timeline and keeps the opening card between TikTok and the collapsed block', () => {
    renderChapter()

    const timeline = findHeading('Quem posta, semana a semana')
    const brandByBrand = findHeading('Marca por marca')
    const question = screen.getByText(QUESTION)

    expect(comesBefore(timeline, brandByBrand)).toBe(true)
    expect(comesBefore(brandByBrand, question)).toBe(true)
    expect(comesBefore(question, findWebDetails())).toBe(true)
  })

  it('keeps the older round with the card first and every part open', () => {
    renderTiktokRound(<CompetitorsSection />, { data: { competitors: competitorsStudy } })

    expect(screen.queryByText(/^Fora do TikTok/)).not.toBeInTheDocument()
    expect(comesBefore(screen.getByText(QUESTION), findHeading('No TikTok'))).toBe(true)
    for (const title of WEB_TITLES) expect(findHeading(title).closest('details')).toBeNull()
  })

  it.each([
    ['No TikTok', 'concorrentes-tiktok'],
    ['Fichas', 'concorrentes-fichas'],
    ['Mapa de promessas', 'concorrentes-promessas'],
    ['No Brasil', 'concorrentes-brasil'],
    ['Queixas repetidas', 'concorrentes-criticas'],
    ['Anúncios na Europa', 'anuncios-europa'],
  ])('opens the collapsed block and goes to the part of the shortcut %s', async (label, id) => {
    const scrollIntoView = mockScroll()
    renderChapter()

    await userEvent.click(screen.getByRole('button', { name: label }))

    expect(findWebDetails().open).toBe(true)
    expect(scrollIntoView.mock.contexts).toEqual([document.getElementById(id)])
  })

  it('leaves the block closed on a shortcut to a part outside it', async () => {
    const scrollIntoView = mockScroll()
    renderChapter()

    await userEvent.click(screen.getByRole('button', { name: 'Semana a semana' }))

    expect(findWebDetails().open).toBe(false)
    expect(scrollIntoView.mock.contexts).toEqual([document.getElementById('concorrentes-linha')])
  })
})

describe('competitors timeline columns', () => {
  it('gives the totals a column wide enough for the weeks and aligns the axis with it', () => {
    renderChapter()

    const rows = within(screen.getByRole('list', { name: 'Vídeos por semana' })).getAllByRole('listitem')
    const axis = screen.getByText('há 52 semanas').closest('p') as HTMLElement

    for (const line of [...rows, axis]) {
      expect(line).toHaveClass('grid-cols-[96px_minmax(0,1fr)_88px]')
    }
  })
})

describe('videos left out of the weekday chart', () => {
  it('says why the old pinned videos are not counted', async () => {
    renderChapter()

    expect(screen.queryByText(/ficaram fora:|ficou fora:/)).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Tactiq' }))

    expect(screen.getByText(/15 de 63 vídeos\./)).toBeInTheDocument()
    expect(
      screen.getByText('3 vídeos fixados ficaram fora: são mais antigos que os não fixados lidos.'),
    ).toBeInTheDocument()
  })

  it('says one pinned video and one of the day of the reading in the singular', () => {
    const pages = makeMeasuredPages()
    const posts = [
      { day: '2026-12-24T00:05:00-03:00', pinned: false },
      { day: '2026-12-20T12:00:00-03:00', pinned: false },
      { day: '2026-01-05T12:00:00-03:00', pinned: true },
    ].map(({ day, pinned }) =>
      makeTiktokPost({ videoId: makeVideoId(day), account: 'tldv.io', seenIn: [1], viewsItem: 1, pinned }),
    )

    renderChapter({ ...pages, posts })

    expect(
      screen.getByText(
        '1 vídeo fixado ficou fora: é mais antigo que os não fixados lidos. 1 vídeo do dia da leitura ficou fora: o dia não terminou.',
      ),
    ).toBeInTheDocument()
  })

  it('still says why when every video read is of the day of the reading', () => {
    const posts = [
      makeTiktokPost({
        videoId: makeVideoId('2026-12-24T00:05:00-03:00'),
        account: 'tldv.io',
        seenIn: [1],
        viewsItem: 1,
      }),
    ]

    renderChapter({ ...makeMeasuredPages(), posts })

    expect(
      screen.getByText('1 vídeo do dia da leitura ficou fora: o dia não terminou.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: /por dia da semana$/ })).not.toBeInTheDocument()
  })
})

describe('summary of the collapsed block without what to count', () => {
  const empty = {
    ...competitorsStudy,
    sheets: [],
    onTikTok: [],
    ads: [],
    promises: [],
    brazil: [],
    criticisms: [],
  }

  function renderEmpty(opened: boolean) {
    const data = makeTiktokRoundData()

    renderTiktokRound(<CompetitorsSection />, {
      data: {
        scriptVersion: 2,
        competitors: empty,
        tiktokPages: makeMeasuredPages(),
        web: {
          ...data.web,
          pages: [{ url: 'https://acme.example', competitor: 'Acme', opened }],
        },
      },
    })
  }

  it('omits the zero counts when pages were opened', () => {
    renderEmpty(true)

    expect(
      screen.getByText(
        'Fora do TikTok: o que a web conta, mapa de promessas, Brasil e anúncios na Europa',
      ),
    ).toBeInTheDocument()
  })

  it('says that nothing was collected when no page was opened', () => {
    renderEmpty(false)

    expect(
      screen.getByText(
        'Fora do TikTok: o que a web conta, mapa de promessas, Brasil e anúncios na Europa; não coletado: nenhuma página aberta',
      ),
    ).toBeInTheDocument()
  })
})
