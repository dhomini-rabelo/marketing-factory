import { CreatorsPaceRow } from '@/pages/channel/tiktok/components/chapters/creators/creators-pace-row'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'
import type { CreatorReading } from '@/pages/channel/tiktok/utils/creator-readings'
import { VIDEO_ORIGIN_LABELS, VideoOrigin } from '@/pages/channel/tiktok/utils/video-origin'

const COLUMNS = [
  { label: 'Criador', width: 170 },
  { label: 'Seguidores', width: 90 },
  { label: 'Posts por semana', width: 130 },
  { label: 'Mediana de visualizações', width: 120 },
  { label: 'Último post', width: 110 },
  { label: 'Vídeo que o trouxe', width: 180 },
  { label: ' ', width: 20 },
]

const EMPTY_GROUPS: Record<VideoOrigin, string> = {
  [VideoOrigin.BRAZIL]: 'nenhum criador do Brasil com país confirmado',
  [VideoOrigin.ABROAD]: 'nenhum criador do exterior com país confirmado',
  [VideoOrigin.UNCONFIRMED]: 'nenhum criador com país por confirmar',
}

type CreatorsPaceGroupProps = { origin: VideoOrigin; creators: CreatorReading[] }

export function CreatorsPaceGroup({ origin, creators }: CreatorsPaceGroupProps) {
  const { state, actions } = useCappedItems(creators)
  const label = VIDEO_ORIGIN_LABELS[origin]

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-1.5 rounded-3 bg-card px-4 py-3 shadow-1">
      <p>
        <span className="rounded-full bg-ink px-2.5 py-0.5 text-[11.5px] font-bold text-card">
          {label}
        </span>
      </p>
      {creators.length === 0 ? (
        <p className="text-[12.5px] text-ink-3">{EMPTY_GROUPS[origin]}</p>
      ) : (
        <WideTable label={`Criadores com ritmo: ${label}`} columns={COLUMNS}>
          {state.visibleItems.map((creator) => (
            <CreatorsPaceRow key={creator.key} creator={creator} />
          ))}
        </WideTable>
      )}
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
