import type { XCreator } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XCreatorsQuestionVideo } from '@/pages/x/components/creators/x-creators-question-video'
import { X_QUESTION_GRID_CLASS_NAME } from '@/pages/x/components/creators/x-creators-questions-columns'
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
        <span className={X_QUESTION_GRID_CLASS_NAME}>
          <span className="min-w-0">
            <span className="text-xs text-ink-3 md:sr-only">Assunto: </span>
            <strong>{topic.label}</strong>
          </span>
          <span className="min-w-0">
            <span className="text-xs text-ink-3 md:sr-only">Sinais: </span>
            <XIndicatorValue
              indicatorKey={findXCreatorsTopicCountKey(topic.label, indicators?.indicators ?? [])}
            />
          </span>
          <span className="grid min-w-0 gap-1">
            <span className="text-xs text-ink-3 md:sr-only">Frase: </span>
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
