import { TiktokMarket, type TiktokTrendingTopic } from '@/api/models/tiktok-round-data'
import { OpenList } from '@/pages/channel/tiktok/components/shared/open-list'
import { MARKET_LABELS, MARKETS } from '@/pages/channel/tiktok/utils/markets'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const HEADINGS: Record<TiktokMarket, string> = {
  [TiktokMarket.BRAZIL]: MARKET_LABELS[TiktokMarket.BRAZIL],
  [TiktokMarket.ABROAD]: 'Exterior e país não informado',
}

export function ChannelTrendingPair({ trending }: { trending: TiktokTrendingTopic[] }) {
  const { round } = useTiktokRound()
  const absence = describeWebAbsence(round)
  return (
    <div className="grid grid-cols-2 gap-3">
      {MARKETS.map((market) => (
        <OpenList
          key={market}
          heading={HEADINGS[market]}
          items={trending
            .filter((topic) => topic.market === market)
            .map((topic, index) => ({
              id: `${topic.subject}-${index}`,
              title: topic.subject,
              note: topic.measured,
              evidences: [topic.evidence],
            }))}
          emptyText={absence}
        />
      ))}
    </div>
  )
}
