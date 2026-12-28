import { CompetitorRole, type Competitor } from '@/api/models/competitor'

export function buildCompetitor(name: string, overrides: Partial<Competitor> = {}): Competitor {
  return {
    id: `id-${name}`,
    name,
    role: CompetitorRole.MAIN,
    marketFocus: 'Pesquisa de mercado',
    services: 'Pesquisas',
    features: 'Painel',
    audience: 'Empresas',
    rationale: 'Concorre no mesmo público',
    url: null,
    incorrect: false,
    qualifiedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  }
}
