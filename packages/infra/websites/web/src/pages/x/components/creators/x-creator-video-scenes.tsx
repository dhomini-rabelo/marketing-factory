import { type XLimits, XVideoWatched } from '@/api/models/x-competitor'
import type { XCreatorVideo } from '@/api/models/x-round-document'
import { XReason } from '@/pages/x/components/common/x-reason'
import { X_NOT_SHOWN } from '@/pages/x/utils/format-x-number'

type XCreatorVideoScenesProps = {
  video: XCreatorVideo
  limits: XLimits
}

export function XCreatorVideoScenes({ video: creatorVideo, limits }: XCreatorVideoScenesProps) {
  const { video, opened } = creatorVideo

  if (!opened) {
    return <p className="text-ink-2">Não foi aberto: ficou fora dos 12 escolhidos</p>
  }

  if (!video) {
    return <XReason field="video" limits={limits} />
  }

  if (video.watched === XVideoWatched.NOT_WATCHED) {
    return (
      <div>
        <p>O bot não conseguiu assistir</p>
        <XReason field="video" limits={limits} />
      </div>
    )
  }

  return (
    <div className="grid gap-2">
      {video.watched === XVideoWatched.PARTIAL && (
        <p className="text-ink-2">Vídeo longo: visto o começo e o fim</p>
      )}
      <p>
        <strong>Primeira cena:</strong> {video.firstScene ?? X_NOT_SHOWN}
      </p>
      <p>
        <strong>Primeira fala:</strong> {video.firstLine ?? X_NOT_SHOWN}
      </p>
    </div>
  )
}
