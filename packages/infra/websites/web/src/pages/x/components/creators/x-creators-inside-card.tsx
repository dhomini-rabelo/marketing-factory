import type { XLimits } from '@/api/models/x-competitor'
import type { XCreator, XCreatorVideo } from '@/api/models/x-round-document'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XCreatorVideoScenes } from '@/pages/x/components/creators/x-creator-video-scenes'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { describeXVideoMetrics, formatXDuration } from '@/pages/x/utils/x-creator-video'
import { X_CREATORS_DESTINATION } from '@/pages/x/utils/x-destination'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_APPROACH_LABELS } from '@/pages/x/utils/x-labels'

type XCreatorsInsideCardProps = {
  creator: XCreator
  video: XCreatorVideo
  limits: XLimits
}

function describeRepliesRead(repliesRead: number): string {
  if (repliesRead === 0) {
    return 'Nenhuma resposta lida'
  }

  return repliesRead === 1 ? '1 resposta lida' : `${repliesRead} respostas lidas`
}

export function XCreatorsInsideCard({ creator, video, limits }: XCreatorsInsideCardProps) {
  const { goTo } = useXNavigation()

  return (
    <li
      aria-label={`Vídeo de @${creator.handle}`}
      className="grid min-w-0 content-start gap-2 rounded-2 bg-card p-3.5 text-[13px] shadow-1 [overflow-wrap:anywhere]"
    >
      <p>
        <strong>@{creator.handle}</strong> · {formatXDate(video.publishedAt)} ·{' '}
        {formatXDuration(video.durationSeconds)} · {X_APPROACH_LABELS[video.approach]} ·{' '}
        {video.tools.join(', ') || 'sem ferramenta citada'}
      </p>
      <XQuote
        text={video.text}
        language={creator.language}
        translation={video.textPt}
        isTruncated={video.textTruncated}
      />
      <XCreatorVideoScenes video={video} limits={limits} />
      <p className="text-ink-2">{describeXVideoMetrics(video)}</p>
      <p className="text-ink-2">{describeRepliesRead(video.repliesRead)}</p>
      <p className="flex flex-wrap gap-x-3">
        <button
          type="button"
          className="cursor-pointer font-semibold text-brand underline"
          onClick={() => goTo(X_CREATORS_DESTINATION, buildXPostFocusKey(video.url))}
        >
          Ver na lista de criadores
        </button>
        <XExternalLink href={video.url}>Abrir no X</XExternalLink>
      </p>
    </li>
  )
}
