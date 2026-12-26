import type { TiktokDescribedVideo } from '@/api/models/tiktok-round-data'
import { VideoAccountCell, VideoOpeningCell } from '@/pages/channel/tiktok/components/chapters/content/content-video-cells'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { WebEvidence } from '@/pages/channel/tiktok/components/shared/web-evidence'
import { NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

export function ContentVideoRow({ video }: { video: TiktokDescribedVideo }) {
  return (
    <ExpandableRow
      label={`Fonte do vídeo de ${video.account ?? video.brand ?? video.id}`}
      actionLabel="fonte"
      cells={[
        <VideoAccountCell video={video} />,
        <VideoOpeningCell video={video} />,
        video.format,
        video.whoAppears ?? NOT_INFORMED,
        <div className="grid gap-0.5 leading-snug">
          <p>{video.numbers ?? NOT_INFORMED}</p>
          {video.numbers && <p className="text-[11px] text-ink-3">declarou: {video.declaredBy ?? NOT_INFORMED}</p>}
        </div>,
      ]}
    >
      <div className="grid gap-2 py-2">
        <p className="text-[12px] text-ink-2">
          <b>Cena:</b> {video.scene ?? NOT_INFORMED} · <b>Duração:</b> {video.duration ?? NOT_INFORMED} · <b>Publicidade paga:</b>{' '}
          {video.paid ?? NOT_INFORMED}
        </p>
        <WebEvidence evidence={video.evidence} />
      </div>
    </ExpandableRow>
  )
}
