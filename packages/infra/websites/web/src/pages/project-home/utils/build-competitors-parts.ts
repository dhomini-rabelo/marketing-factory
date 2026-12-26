import type { HomeMarket } from '@/api/models/market-research'
import type { ChapterPartLink } from '@/layout/utils/research/research-scope'

export function buildCompetitorsParts(homeMarket: HomeMarket) {
  return {
    positions: { id: 'concorrentes-posicao', label: 'Posição de cada um' },
    promises: { id: 'concorrentes-promessas', label: 'Mapa de promessas' },
    presence: { id: 'concorrentes-origem', label: `Presença local: ${homeMarket.name}` },
    criticisms: { id: 'concorrentes-criticas', label: 'Críticas que se repetem' },
    otherBrands: { id: 'concorrentes-outras', label: 'Outras marcas' },
  } satisfies Record<string, ChapterPartLink>
}
