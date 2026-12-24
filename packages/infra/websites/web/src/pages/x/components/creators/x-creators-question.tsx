import type { XCreator } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XCreatorsQuestionVideo } from '@/pages/x/components/creators/x-creators-question-video'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import {
  findXCreatorsTopicCountKey,
  findXVideoCreator,
  groupXSignalsByVideo,
} from '@/pages/x/utils/x-creators'
import type { XSignalTopic } from '@/pages/x/utils/x-signal-topics'

type XCreatorsQuestionProps = {
  topic: XSignalTopic
  creators: XCreator[]
}

export function XCreatorsQuestion({ topic, creators }: XCreatorsQuestionProps) {
  const { indicators } = useXRound()
  const [first] = topic.signals
  const owner = findXVideoCreator(creators, first.sourceUrl)

  return (
    <XDetails
      summary={
        <span className="inline-grid gap-1 align-top [overflow-wrap:anywhere]">
          <span className="flex flex-wrap items-baseline gap-x-2.5">
            <strong>{topic.label}</strong>
            <span className="text-ink-2">
              Sinais:{' '}
              <XIndicatorValue
                indicatorKey={findXCreatorsTopicCountKey(
                  topic.label,
                  indicators?.indicators ?? [],
                )}
              />
            </span>
          </span>
          <span lang={first.language ?? undefined}>{first.quote}</span>
          {first.quotePt && (
            <span lang="pt-BR" className="text-ink-2">
              {first.quotePt}
            </span>
          )}
          <span className="text-xs text-ink-3">
            {owner ? `vídeo de @${owner.handle}` : 'vídeo não gravado nos cartões'}
          </span>
        </span>
      }
    >
      {groupXSignalsByVideo(topic.signals).map(([url, signals]) => (
        <XCreatorsQuestionVideo
          key={url}
          url={url}
          signals={signals}
          handle={findXVideoCreator(creators, url)?.handle}
        />
      ))}
    </XDetails>
  )
}
