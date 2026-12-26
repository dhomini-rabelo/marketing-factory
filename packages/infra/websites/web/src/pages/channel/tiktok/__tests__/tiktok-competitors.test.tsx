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
