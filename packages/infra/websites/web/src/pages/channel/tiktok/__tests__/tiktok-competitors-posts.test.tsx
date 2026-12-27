import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CompetitorRole, type Competitor } from '@/api/models/competitor'
import { TiktokAccountConfirmation, type TiktokPagesStudy } from '@/api/models/tiktok-round-data'
import { makeMeasuredPages } from '@/pages/channel/tiktok/__tests__/measured-pages'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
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
    expect(within(findBrandLine('tl;dv')).getByText('48 vídeos')).toBeInTheDocument()
    expect(within(findBrandLine('Otter')).getByText('3 vídeos')).toBeInTheDocument()
    expect(screen.getByText('há 52 semanas')).toBeInTheDocument()
    expect(screen.getByText('véspera da leitura')).toBeInTheDocument()
    expect(screen.getByText(/só os vídeos carregados\./)).toBeInTheDocument()
  })

  it('marks as not loaded only the brand whose videos did not reach a year back', () => {
    renderChapter()

    expect(screen.getAllByText('não carregado')).toHaveLength(1)
    expect(within(findBrandLine('tl;dv')).getByText('não carregado')).toBeInTheDocument()
    expect(within(findBrandLine('tl;dv')).getAllByTitle(/na semana$/)).toHaveLength(24)
    expect(within(findBrandLine('Otter')).getAllByTitle(/na semana$/)).toHaveLength(52)
  })

  it('says why a brand has no bars', () => {
    renderChapter(makeMeasuredPages(), [makeCompetitor('Ghost')])

    expect(within(findBrandLine('Fathom')).getByText('conta não encontrada')).toBeInTheDocument()
    expect(within(findBrandLine('Fathom')).queryByTitle(/na semana$/)).not.toBeInTheDocument()
    expect(
      within(findBrandLine('Ghost')).getByText('não coletado: perfil não salvo'),
    ).toBeInTheDocument()
  })

  it('says a profile without videos has none instead of drawing empty weeks', () => {
    const { profiles } = makePagesOf('Otter')

    renderChapter(makeMeasuredPages({ profiles: [{ ...profiles[0], videoTotal: 0 }], posts: [] }))

    expect(within(findBrandLine('Otter')).getByText('nenhum vídeo no perfil')).toBeInTheDocument()
    expect(within(findBrandLine('Otter')).queryByTitle(/na semana$/)).not.toBeInTheDocument()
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
