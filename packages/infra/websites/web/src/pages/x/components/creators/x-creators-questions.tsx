import type { XCreatorsDocument } from '@/api/models/x-round-document'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XCreatorsBlock } from '@/pages/x/components/creators/x-creators-block'
import { XCreatorsQuestion } from '@/pages/x/components/creators/x-creators-question'
import {
  X_QUESTION_COLUMNS,
  X_QUESTION_GRID_CLASS_NAME,
} from '@/pages/x/components/creators/x-creators-questions-columns'
import { summarizeXReplies } from '@/pages/x/utils/x-creators'
import { groupXSignalTopics } from '@/pages/x/utils/x-signal-topics'

type XCreatorsQuestionsProps = {
  creators: XCreatorsDocument
}

export function XCreatorsQuestions({ creators }: XCreatorsQuestionsProps) {
  const topics = groupXSignalTopics(creators.signals)
  const isMissing = creators.limits.missing.some((item) => item.field === 'signals')

  return (
    <XCreatorsBlock
      title="O que a audiência pergunta"
      subtitle={summarizeXReplies(creators.creators, creators.signals.length)}
    >
      {(topics.length === 0 || isMissing) && (
        <XReason field="signals" limits={creators.limits} isCard={topics.length === 0} />
      )}
      {topics.length > 0 && (
        <div className="rounded-2 bg-card shadow-1">
          <div aria-hidden className="hidden px-3.5 py-2 text-[11.5px] font-semibold text-ink-3 md:block">
            <span className={`ml-4 ${X_QUESTION_GRID_CLASS_NAME}`}>
              {X_QUESTION_COLUMNS.map((column) => (
                <span key={column}>{column}</span>
              ))}
            </span>
          </div>
          <div className="border-line md:border-t">
            {topics.map((topic) => (
              <XCreatorsQuestion key={topic.label} topic={topic} creators={creators.creators} />
            ))}
          </div>
        </div>
      )}
    </XCreatorsBlock>
  )
}
