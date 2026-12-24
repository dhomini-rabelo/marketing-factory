import type { XCreatorsDocument } from '@/api/models/x-round-document'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XCreatorsBlock } from '@/pages/x/components/creators/x-creators-block'
import { XCreatorsQuestion } from '@/pages/x/components/creators/x-creators-question'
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
        <XReason field="signals" limits={creators.limits} />
      )}
      {topics.length > 0 && (
        <div className="rounded-2 bg-card shadow-1">
          {topics.map((topic) => (
            <XCreatorsQuestion key={topic.label} topic={topic} creators={creators.creators} />
          ))}
        </div>
      )}
    </XCreatorsBlock>
  )
}
