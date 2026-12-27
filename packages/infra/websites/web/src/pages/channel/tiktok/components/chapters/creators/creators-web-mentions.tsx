import type { TiktokCitedCreator, TiktokWebMention } from '@/api/models/tiktok-round-data'
import { CreatorsMentionsList } from '@/pages/channel/tiktok/components/chapters/creators/creators-mentions-list'
import { MarketPair } from '@/pages/channel/tiktok/components/shared/market-pair'

type CreatorsWebMentionsProps = {
  mentions: TiktokWebMention[]
  cited: TiktokCitedCreator[]
}

export function CreatorsWebMentions({ mentions, cited }: CreatorsWebMentionsProps) {
  return (
    <MarketPair title="Quem a web cita">
      {(market) => (
        <CreatorsMentionsList
          mentions={mentions.filter((mention) => mention.market === market)}
          cited={cited.filter((creator) => creator.market === market)}
        />
      )}
    </MarketPair>
  )
}
