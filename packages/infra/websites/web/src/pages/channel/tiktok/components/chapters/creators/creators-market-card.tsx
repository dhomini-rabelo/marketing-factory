import type { ReactNode } from 'react'
import type { TiktokMarket } from '@/api/models/tiktok-round-data'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { MARKET_LABELS } from '@/pages/channel/tiktok/utils/markets'

type CreatorsMarketCardProps = {
  market: TiktokMarket
  children: ReactNode
}

export function CreatorsMarketCard({ market, children }: CreatorsMarketCardProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-3 bg-card px-4 py-3 shadow-1">
      <p className="flex items-center gap-2">
        <span className="rounded-full bg-ink px-2.5 py-0.5 text-[11.5px] font-bold text-card">{MARKET_LABELS[market]}</span>
        <SourceMark kind="web" />
      </p>
      {children}
    </div>
  )
}
