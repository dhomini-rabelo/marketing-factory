import { type XCompetitor, XStage } from '@/api/models/x'
import { cn } from '@/layout/utils/styles'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XReason } from '@/pages/x/components/common/x-reason'
import { X_TOPIC_COLUMNS_CLASS_NAME } from '@/pages/x/components/competitor/audience/x-audience-class-names'
import { XTopicRow } from '@/pages/x/components/competitor/audience/x-topic-row'
import {
  X_TABLE_CLASS_NAME,
  X_TABLE_HEADER_CLASS_NAME,
} from '@/pages/x/components/competitor/x-table-class-names'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { hasXGap } from '@/pages/x/utils/x-missing-reason'
import { listXOfficialReplies } from '@/pages/x/utils/x-official-replies'
import { groupXSignalTopics } from '@/pages/x/utils/x-signal-topics'

type XAudienceSectionProps = {
  competitor: XCompetitor
}

export function XAudienceSection({ competitor }: XAudienceSectionProps) {
  const { name, posts, limits } = competitor
  const signals = listXOfficialReplies(competitor)
  const stage = competitor.stages[XStage.CONVERSATIONS]
  const topics = groupXSignalTopics(signals)
  const hasTopicsGap = hasXGap('signals', stage, limits)

  return (
    <section aria-label="O que o público responde" className="grid gap-3">
      {topics.length === 0 && <XReason field="signals" stage={stage} limits={limits} isCard />}
      {topics.length > 0 && (
        <div className={X_TABLE_CLASS_NAME}>
          <div
            aria-hidden
            className={cn(X_TABLE_HEADER_CLASS_NAME, X_TOPIC_COLUMNS_CLASS_NAME)}
          >
            <span>Assunto</span>
            <span>Respostas</span>
            <span>Uma frase</span>
            <span>Resposta da marca</span>
          </div>
          <ul aria-label="Assuntos">
            {topics.map((topic) => (
              <XTopicRow key={topic.label} competitorName={name} topic={topic} posts={posts} />
            ))}
          </ul>
          <div className="grid gap-1 border-t border-line px-3.5 py-2 text-ink-2">
            {hasTopicsGap && <XReason field="signals" stage={stage} limits={limits} />}
            <p>
              Total de respostas: {signals.length} · Taxa geral de resposta da marca:{' '}
              <XIndicatorValue indicatorKey={buildXCompetitorKey(name, 'signals/replyRate')} />
            </p>
          </div>
        </div>
      )}
    </section>
  )
}
