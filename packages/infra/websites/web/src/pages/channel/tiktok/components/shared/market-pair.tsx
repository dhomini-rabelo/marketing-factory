import type { ReactNode } from 'react'
import type { TiktokMarket } from '@/api/models/tiktok-round-data'
import { cn } from '@/layout/utils/styles'
import { MARKET_LABELS, MARKETS } from '@/pages/channel/tiktok/utils/markets'

type MarketPairProps = {
  title: string
  stacksBelowXl?: boolean
  children: (market: TiktokMarket) => ReactNode
}

export function MarketPair({ title, stacksBelowXl, children }: MarketPairProps) {
  return (
    <div className="grid gap-2">
      <h4 className="text-[14px] font-bold">{title}</h4>
      <div className={cn('grid grid-cols-2 gap-3', stacksBelowXl && 'max-xl:grid-cols-1')}>
        {MARKETS.map((market) => (
          <section
            key={market}
            aria-label={`${title}: ${MARKET_LABELS[market]}`}
            className="grid grid-cols-[minmax(0,1fr)] content-start gap-2 rounded-3 bg-card p-3 shadow-1"
          >
            <p className="justify-self-start rounded-full bg-ink px-2.5 py-0.5 text-[11.5px] font-bold text-card">
              {MARKET_LABELS[market]}
            </p>
            {children(market)}
          </section>
        ))}
      </div>
    </div>
  )
}
