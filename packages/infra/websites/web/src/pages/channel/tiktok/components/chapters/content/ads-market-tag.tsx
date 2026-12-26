import type { TiktokMarket } from '@/api/models/tiktok-round-data'
import { MARKET_LABELS } from '@/pages/channel/tiktok/utils/markets'

export function AdsMarketTag({ market }: { market: TiktokMarket }) {
  return (
    <span className="justify-self-start rounded-full bg-ink px-2.5 py-0.5 text-[11.5px] font-bold text-card">
      {MARKET_LABELS[market]}
    </span>
  )
}
