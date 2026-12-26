import { TiktokMediaFormat, type TiktokRoundData } from '@/api/models/tiktok-round-data'
import { AdsMarketPair } from '@/pages/channel/tiktok/components/chapters/content/ads-market-pair'
import { FormatsResultGroup } from '@/pages/channel/tiktok/components/chapters/content/formats-result-group'
import { describeFormat, listAdItems, type AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import { CollectedPart, explainEmpty } from '@/pages/channel/tiktok/utils/empty-reason'
import { tallyBy } from '@/pages/channel/tiktok/utils/tally-sheets'

function renderGroups(items: AnnotatedItem[]) {
  const { rows, unknownItems } = tallyBy(items, describeFormat)

  return (
    <>
      {rows.map((row) => (
        <FormatsResultGroup key={row.label} label={row.label} items={row.items} />
      ))}
      {unknownItems.length > 0 && <FormatsResultGroup label={TiktokMediaFormat.UNKNOWN} items={unknownItems} />}
    </>
  )
}

export function FormatsRoundAds({ data }: { data: TiktokRoundData }) {
  return (
    <AdsMarketPair
      title="Anúncios desta rodada: só a categoria do seu produto, um a um"
      itemsOf={(market) => listAdItems(data, market)}
      emptyTextOf={(market) => explainEmpty(data, { part: CollectedPart.ADS, market })}
    >
      {renderGroups}
    </AdsMarketPair>
  )
}
