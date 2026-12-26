import type { TiktokDescribedVideo, TiktokVideoGroup } from '@/api/models/tiktok-round-data'
import { ContentVideoRow } from '@/pages/channel/tiktok/components/chapters/content/content-video-row'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [
  { label: 'Conta ou marca', width: 140 },
  { label: 'Abertura' },
  { label: 'Formato', width: 130 },
  { label: 'Quem aparece', width: 140 },
  { label: 'Números · quem declarou', width: 180 },
  { label: ' ', width: 62 },
]

export function ContentVideosTable({ group, videos }: { group: TiktokVideoGroup; videos: TiktokDescribedVideo[] }) {
  const { round } = useTiktokRound()
  const { state, actions } = useCappedItems(videos)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-3 bg-card px-4 py-3 shadow-1">
      <p className="justify-self-start rounded-full bg-ink px-2.5 py-0.5 text-[11.5px] font-bold text-card">{group}</p>
      <WideTable label={`Vídeos reais: ${group}`} columns={COLUMNS}>
        {state.visibleItems.map((video) => (
          <ContentVideoRow key={video.id} video={video} />
        ))}
      </WideTable>
      {videos.length === 0 && <p className="text-[12.5px] font-semibold text-attention">{describeWebAbsence(round)}</p>}
      <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
    </div>
  )
}
