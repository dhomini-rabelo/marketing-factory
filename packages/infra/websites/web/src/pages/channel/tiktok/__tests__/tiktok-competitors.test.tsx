import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CompetitorRole, type Competitor } from '@/api/models/competitor'
import { TiktokBrandStatus, type TiktokCompetitorsStudy } from '@/api/models/tiktok-round-data'
import { makeTiktokWebEvidence } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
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

function renderChapter(study: Partial<TiktokCompetitorsStudy> = {}, competitors: Competitor[] = []) {
  return renderTiktokRound(<CompetitorsSection />, { data: { competitors: makeStudy(study) }, competitors })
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
    renderChapter({}, [makeCompetitor('Ghost'), makeCompetitor('Wrong', { incorrect: true })])

    const row = findRow('Concorrentes no TikTok', 'Ghost')
    expect(within(row).getByText('não achado')).toBeInTheDocument()
    expect(within(row).getByText('não achado nas páginas abertas')).toBeInTheDocument()
    expect(within(row).getByText(/nenhuma página aberta para esta marca/)).toBeInTheDocument()
    expect(screen.queryByText('Wrong')).not.toBeInTheDocument()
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
    renderChapter({ sheets: [sheet] })

    const row = findRow('Fichas dos concorrentes', 'notes by itself')
    await userEvent.click(within(row).getByRole('button', { name: 'Ficha de Acme' }))

    expect(screen.getByText('US$ 10 a month')).toBeInTheDocument()
    expect(screen.getByText('US$ 12 a month')).toBeInTheDocument()
    expect(screen.getByText('two sources disagree')).toBeInTheDocument()
    expect(screen.getByText('has an affiliate program')).toBeInTheDocument()
    const audience = screen.getByRole('region', { name: 'Acme: Para quem fala' })
    expect(within(audience).getByText('não achado nas páginas abertas')).toBeInTheDocument()
  })

  it('says the price was not seen and keeps a brand without sheet', async () => {
    renderChapter({ sheets: [{ ...sheet, summary: { ...sheet.summary, price: '' }, prices: [] }] }, [
      makeCompetitor('Ghost'),
    ])

    const ghost = findRow('Fichas dos concorrentes', 'Ghost')
    expect(within(ghost).getAllByText('não achado nas páginas abertas')).toHaveLength(2)
    expect(within(ghost).getByText('preço não visto')).toBeInTheDocument()

    await userEvent.click(within(ghost).getByRole('button', { name: 'Ficha de Ghost' }))
    const sheets = screen.getByRole('table', { name: 'Fichas dos concorrentes' })
    expect(within(sheets).getByText(/nenhuma página aberta para esta marca/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Ficha de Acme' }))
    const prices = screen.getByRole('region', { name: 'Acme: Preços' })
    expect(within(prices).getByText('preço não visto')).toBeInTheDocument()
  })
})
