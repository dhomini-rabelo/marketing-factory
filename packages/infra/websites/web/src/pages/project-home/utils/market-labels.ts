import type { MarketCompetitorsChapter, MarketCustomersChapter, MarketOverviewChapter } from '@/api/models/market-research'

export const RULE_SUBJECT_LABELS: Record<MarketOverviewChapter['rules'][number]['subject'], string> = {
  product_use: 'Uso do produto',
  advertising: 'Publicidade',
}

export const RULE_ORIGIN_LABELS: Record<MarketOverviewChapter['rules'][number]['origin'], string> = {
  law: 'lei',
  court: 'decisão judicial',
  official_guide: 'guia oficial',
  third_party: 'leitura de terceiro',
}

export const USED_BY_LABELS: Record<MarketCustomersChapter['vocabulary'][number]['usedBy'], string> = {
  customer: 'cliente',
  brand: 'marca',
  press: 'imprensa',
}

export const PROMISE_REACH_TITLES: Record<MarketCompetitorsChapter['promises'][number]['reach'], string> = {
  all: 'Todas prometem',
  several: 'Várias prometem',
  one: 'Só uma promete',
  none: 'Nenhuma promete',
}
