import type { TiktokDescribedVideo } from '@/api/models/tiktok-round-data'
import { VideoAccountCell, VideoOpeningCell } from '@/pages/channel/tiktok/components/chapters/content/content-video-cells'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { WebEvidence } from '@/pages/channel/tiktok/components/shared/web-evidence'
import { NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

export function ContentBannedRow({ video }: { video: TiktokDescribedVideo }) {
  return (
    <ExpandableRow
      label={`Fonte do vídeo vetado de ${video.account ?? video.brand ?? video.id}`}
      actionLabel="fonte"
      cells={[
        <div className="grid justify-items-start gap-1">
          <span className="rounded-full bg-attention px-2 py-0.5 text-[10.5px] font-bold text-card">vetado</span>
          <VideoAccountCell video={video} />
        </div>,
        <VideoOpeningCell video={video} />,
        video.banned?.by ?? NOT_INFORMED,
        <span className="leading-snug">{video.banned?.reason ?? NOT_INFORMED}</span>,
        video.banned?.country ?? NOT_INFORMED,
      ]}
    >
      <div className="py-2">
        <WebEvidence evidence={video.evidence} />
      </div>
    </ExpandableRow>
  )
}
