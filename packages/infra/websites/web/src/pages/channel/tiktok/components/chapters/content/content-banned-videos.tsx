import type { TiktokDescribedVideo } from '@/api/models/tiktok-round-data'
import { ContentBannedRow } from '@/pages/channel/tiktok/components/chapters/content/content-banned-row'
import { isBannedVideo } from '@/pages/channel/tiktok/components/chapters/content/is-banned-video'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { ShowMoreButton } from '@/pages/channel/tiktok/components/shared/show-more-button'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { useCappedItems } from '@/pages/channel/tiktok/hooks/use-capped-items'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [
  { label: 'Conta ou marca', width: 150 },
  { label: 'Abertura' },
  { label: 'Quem decidiu', width: 150 },
  { label: 'Motivo', width: 240 },
  { label: 'País', width: 100 },
  { label: ' ', width: 62 },
]

export function ContentBannedVideos({ videos }: { videos: TiktokDescribedVideo[] }) {
  const { round } = useTiktokRound()
  const bannedVideos = videos.filter(isBannedVideo)
  const { state, actions } = useCappedItems(bannedVideos)

  return (
    <ChapterPart id="conteudo-vetados" title="Vídeos vetados" note="anúncios barrados por regulador; nunca viram sugestão">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-1.5 rounded-3 bg-card px-4 py-3 shadow-1">
        <WideTable label="Vídeos vetados" columns={COLUMNS}>
          {state.visibleItems.map((video) => (
            <ContentBannedRow key={video.id} video={video} />
          ))}
        </WideTable>
        {bannedVideos.length === 0 && <p className="text-[12.5px] font-semibold text-attention">{describeWebAbsence(round)}</p>}
        <ShowMoreButton hiddenCount={state.hiddenCount} isExpanded={state.isExpanded} onClick={actions.toggle} />
      </div>
    </ChapterPart>
  )
}
