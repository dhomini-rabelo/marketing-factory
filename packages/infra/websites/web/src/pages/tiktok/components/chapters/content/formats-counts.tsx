import type { TiktokMarket, TiktokRoundData } from '@/api/models/tiktok-round-data'
import { FormatsMarketCounts } from '@/pages/tiktok/components/chapters/content/formats-market-counts'
import { MarketPair } from '@/pages/tiktok/components/shared/market-pair'
import { listAnnotatedItems } from '@/pages/tiktok/utils/annotated-items'

export function FormatsCounts({ data }: { data: TiktokRoundData }) {
  const renderMarket = (market: TiktokMarket) => (
    <FormatsMarketCounts items={listAnnotatedItems(data, market)} notCollected={data.notCollected} />
  )

  return <MarketPair title="Formatos e tipos vistos nos anúncios e vídeos">{renderMarket}</MarketPair>
}
