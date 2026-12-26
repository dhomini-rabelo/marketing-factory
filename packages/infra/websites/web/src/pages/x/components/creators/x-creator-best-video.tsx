import type { XLimits } from '@/api/models/x-competitor'
import type { XCreatorVideo } from '@/api/models/x-round-document'
import { XProofButton } from '@/pages/x/components/common/x-proof-button'
import { XReason } from '@/pages/x/components/common/x-reason'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import { findXBestVideo, getXVideoInteractions, previewXText } from '@/pages/x/utils/x-creators'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_CREATORS_DESTINATION } from '@/pages/x/utils/x-destination'

type XCreatorBestVideoProps = {
  handle: string
  videos: XCreatorVideo[]
  limits: XLimits
}

export function XCreatorBestVideo({ handle, videos, limits }: XCreatorBestVideoProps) {
  const { goTo } = useXNavigation()
  const best = findXBestVideo(videos)

  if (!best) {
    return <XReason field="creators.videos" limits={limits} />
  }

  const { video, isByBookmarks } = best
  const amount = formatXCount(
    isByBookmarks ? video.metrics.bookmarks : getXVideoInteractions(video),
    video.metricsApproximate,
  )

  return (
    <div>
      <strong>Melhor vídeo</strong>{' '}
      {isByBookmarks ? '(mais salvo)' : '(mais interações: nenhum vídeo mostra salvos)'}
      <XProofButton onClick={() => goTo(X_CREATORS_DESTINATION, buildXPostFocusKey(video.url))}>
        @{handle}: “{previewXText(video.text)}” · {isByBookmarks ? 'salvos' : 'interações'}:{' '}
        {amount}
      </XProofButton>
    </div>
  )
}
