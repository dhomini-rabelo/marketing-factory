import type { TiktokCreator } from '@/api/models/tiktok-round-data'
import { CreatorsVideoDetail } from '@/pages/channel/tiktok/components/chapters/creators/creators-video-detail'
import { CreatorsVideoSummary } from '@/pages/channel/tiktok/components/chapters/creators/creators-video-summary'
import { DataTable } from '@/pages/channel/tiktok/components/data-table'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { ValueText } from '@/pages/channel/tiktok/components/shared/value-text'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'

const COLUMNS = [
  { label: 'Perfil e vídeo assistido' },
  { label: 'Seguidores', width: 80 },
  { label: 'Views do perfil', width: 74 },
  { label: 'Publi', width: 48 },
  { label: ' ', width: 20 },
]

export function CreatorsVideoTable({ creators }: { creators: TiktokCreator[] }) {
  const { state, actions } = useCappedItems(creators)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
      <DataTable label="Criadores" columns={COLUMNS}>
        {state.visibleItems.map((creator, index) => (
          <ExpandableRow
            key={`${creator.handle}-${index}`}
            label={`Detalhe de ${creator.handle}`}
            cells={[
              <CreatorsVideoSummary creator={creator} />,
              <ValueText value={creator.followers} fallback="não coletado" />,
              <ValueText value={creator.views} fallback="não coletado" />,
              <ValueText value={creator.sponsored} fallback="não coletado" />,
            ]}
          >
            <CreatorsVideoDetail creator={creator} />
          </ExpandableRow>
        ))}
      </DataTable>
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
