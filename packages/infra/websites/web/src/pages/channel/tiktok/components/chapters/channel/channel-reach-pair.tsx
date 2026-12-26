import type { TiktokReachFact } from '@/api/models/tiktok-round-data'
import { OpenList } from '@/pages/channel/tiktok/components/shared/open-list'
import { MARKET_LABELS, MARKETS } from '@/pages/channel/tiktok/utils/markets'

export function ChannelReachPair({ reach }: { reach: TiktokReachFact[] }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {MARKETS.map((market) => (
        <OpenList
          key={market}
          heading={MARKET_LABELS[market]}
          items={reach
            .filter((fact) => fact.market === market)
            .map((fact, index) => ({ id: `${fact.title}-${index}`, tag: fact.topic, title: fact.title, evidences: [fact.evidence] }))}
          emptyText="não achado nas páginas abertas"
        />
      ))}
    </div>
  )
}
