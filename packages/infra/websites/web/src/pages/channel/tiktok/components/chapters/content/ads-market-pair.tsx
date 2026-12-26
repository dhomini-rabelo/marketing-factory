import type { ReactNode } from 'react'
import type { TiktokMarket } from '@/api/models/tiktok-round-data'
import { AdsMarketTag } from '@/pages/channel/tiktok/components/chapters/content/ads-market-tag'
import type { AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import { MARKET_LABELS, MARKETS } from '@/pages/channel/tiktok/utils/markets'

type AdsMarketPairProps = {
  title: string
  itemsOf: (market: TiktokMarket) => AnnotatedItem[]
  emptyTextOf: (market: TiktokMarket) => string
  children: (items: AnnotatedItem[], market: TiktokMarket) => ReactNode
}

export function AdsMarketPair({ title, itemsOf, emptyTextOf, children }: AdsMarketPairProps) {
  const filled = MARKETS.filter((market) => itemsOf(market).length > 0)
  const empty = MARKETS.filter((market) => itemsOf(market).length === 0)

  return (
    <div className="grid gap-2">
      <h3 className="text-[14px] font-bold">{title}</h3>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(440px,1fr))] gap-3">
        {filled.map((market) => (
          <section
            key={market}
            aria-label={`${title}: ${MARKET_LABELS[market]}`}
            className="grid grid-cols-[minmax(0,1fr)] content-start gap-2 rounded-3 bg-card p-3 shadow-1"
          >
            <AdsMarketTag market={market} />
            {children(itemsOf(market), market)}
          </section>
        ))}
      </div>
      {empty.map((market) => (
        <p key={market} className="flex items-center gap-2 rounded-3 bg-card px-3 py-2 text-[12.5px] shadow-1">
          <AdsMarketTag market={market} />
          <span className="italic text-attention">{emptyTextOf(market)}</span>
        </p>
      ))}
    </div>
  )
}
