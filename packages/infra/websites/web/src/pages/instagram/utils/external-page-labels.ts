import {
  InstagramExternalExcerptKind,
  InstagramExternalMarket,
  type InstagramExternalFact,
  type InstagramExternalPage,
} from '@/api/models/instagram'
import { formatAmount } from './format'
import { describeMissing } from './post-labels'

const ISO_DATES = /(\d{4})-(\d{2})-(\d{2})/g

export const MARKET_LABELS: Record<InstagramExternalMarket, string> = {
  [InstagramExternalMarket.BRAZIL]: 'Brasil',
  [InstagramExternalMarket.ABROAD]: 'exterior',
  [InstagramExternalMarket.BOTH]: 'Brasil e exterior',
}

export function describePublishedAt(publishedAt: string | null): string {
  return publishedAt ? publishedAt.replace(ISO_DATES, '$3/$2/$1') : 'sem data'
}

type FactMarketInput = {
  fact: InstagramExternalFact
  notMeasured: InstagramExternalPage['notMeasured']
}

export function describeFactMarket({ fact, notMeasured }: FactMarketInput): string {
  const market = fact.market
    ? MARKET_LABELS[fact.market]
    : describeMissing(notMeasured[`facts.${fact.id}.market`])

  return `mercado: ${market}`
}

export function describeExcerpt({
  excerpt,
  excerptKind,
}: Pick<InstagramExternalFact, 'excerpt' | 'excerptKind'>): string {
  return excerptKind === InstagramExternalExcerptKind.QUOTE
    ? `“${excerpt}”`
    : `Em outras palavras: ${excerpt}`
}

export function describePagesWithoutFacts(count: number): string {
  const pages = formatAmount({
    value: count,
    singular: 'página de fora foi gravada',
    plural: 'páginas de fora foram gravadas',
  })
  const absence = count === 1 ? 'não aparece' : 'não aparecem'

  return `${pages} sem nenhum fato e ${absence} em nenhuma pergunta.`
}

export function describeUnopenedPages(count: number): string {
  const pages = formatAmount({
    value: count,
    singular: 'página de fora',
    plural: 'páginas de fora',
  })

  return `O site não abriu para leitura ${pages}.`
}
