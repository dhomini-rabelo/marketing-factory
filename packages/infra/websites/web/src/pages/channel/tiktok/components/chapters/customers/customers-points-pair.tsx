import {
  TiktokCustomerPointKind,
  TiktokEvidenceMarket,
  type TiktokCustomerPoint,
} from '@/api/models/tiktok-round-data'
import { describeEmptyQuotes } from '@/pages/channel/tiktok/components/chapters/customers/empty-quotes-text'
import { OpenList, type OpenItem } from '@/pages/channel/tiktok/components/shared/open-list'
import { countBrandsInQuotes } from '@/pages/channel/tiktok/utils/customer-reach'
import { MARKET_LABELS, MARKETS } from '@/pages/channel/tiktok/utils/markets'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'

type CustomersPointsPairProps = {
  points: TiktokCustomerPoint[]
  kind: TiktokCustomerPointKind
  brands: string[]
}

function describeSwitchSource({ quotes }: TiktokCustomerPoint) {
  const sources = [...new Set(quotes.map((quote) => quote.sourceName))].join(', ')
  const isCountryUnstated = quotes.every((quote) => quote.market === TiktokEvidenceMarket.UNSTATED)

  return isCountryUnstated ? `fonte: ${sources}, país não informado` : `fonte: ${sources}`
}

function describeReach(point: TiktokCustomerPoint, brands: string[]) {
  if (brands.length === 0) return undefined

  const seen = countBrandsInQuotes(point, brands)

  if (seen === 0 && point.kind === TiktokCustomerPointKind.SWITCH_REASON) return undefined

  return seen === 0
    ? `frases só de produto fora das ${brands.length} marcas`
    : `frases de ${seen} das ${brands.length} marcas`
}

function describePoint(point: TiktokCustomerPoint, brands: string[]) {
  if (point.quotes.length === 0) return 'sem frase gravada'

  const source = point.kind === TiktokCustomerPointKind.SWITCH_REASON ? describeSwitchSource(point) : undefined

  return [source, describeReach(point, brands)].filter(Boolean).join(' · ') || undefined
}

export function CustomersPointsPair({ points, kind, brands }: CustomersPointsPairProps) {
  const { round } = useTiktokRound()
  const toItem = (point: TiktokCustomerPoint, index: number): OpenItem => ({
    id: `${index}:${point.summary}`,
    title: point.summary,
    note: describePoint(point, brands),
    evidences: point.quotes,
  })

  return (
    <div className="grid grid-cols-2 gap-3">
      {MARKETS.map((market) => (
        <OpenList
          key={market}
          heading={MARKET_LABELS[market]}
          emptyText={describeEmptyQuotes(round, market)}
          items={points.filter((point) => point.market === market && point.kind === kind).map(toItem)}
        />
      ))}
    </div>
  )
}
