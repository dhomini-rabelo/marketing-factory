import { CreatorsPaceAccount } from '@/pages/tiktok/components/chapters/creators/creators-pace-account'
import { CreatorsPaceDetail } from '@/pages/tiktok/components/chapters/creators/creators-pace-detail'
import { CreatorsPaceVideo } from '@/pages/tiktok/components/chapters/creators/creators-pace-video'
import { listPaceCells } from '@/pages/tiktok/components/chapters/creators/list-pace-cells'
import { ExpandableRow } from '@/pages/tiktok/components/expandable-row'
import type { CreatorReading } from '@/pages/tiktok/utils/creator-readings'

export function CreatorsPaceRow({ creator }: { creator: CreatorReading }) {
  return (
    <ExpandableRow
      label={`Ficha de @${creator.account}`}
      cells={[
        <CreatorsPaceAccount creator={creator} />,
        ...listPaceCells(creator),
        <CreatorsPaceVideo video={creator.leadVideo} hasSearches={creator.hasSearches} />,
      ]}
    >
      <CreatorsPaceDetail creator={creator} />
    </ExpandableRow>
  )
}
