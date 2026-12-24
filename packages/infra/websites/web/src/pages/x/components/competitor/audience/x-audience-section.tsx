import { type XCompetitor, XStage } from '@/api/models/x'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XTopicRow } from '@/pages/x/components/competitor/audience/x-topic-row'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { hasXGap } from '@/pages/x/utils/x-missing-reason'
import { groupXSignalTopics } from '@/pages/x/utils/x-signal-topics'

type XAudienceSectionProps = {
  competitor: XCompetitor
}

export function XAudienceSection({ competitor }: XAudienceSectionProps) {
  const { name, signals, posts, limits } = competitor
  const stage = competitor.stages[XStage.CONVERSATIONS]
  const topics = groupXSignalTopics(signals)
  const isReasonShown = topics.length === 0 || hasXGap('signals', stage, limits)

  return (
    <section aria-label="O que o público responde" className="grid gap-3">
      <h3 className="text-base font-bold">O que o público responde</h3>
      {isReasonShown && <XReason field="signals" stage={stage} limits={limits} />}
      {topics.length > 0 && (
        <>
          <ul aria-label="Assuntos" className="grid items-start gap-3 md:grid-cols-2">
            {topics.map((topic) => (
              <XTopicRow key={topic.label} competitorName={name} topic={topic} posts={posts} />
            ))}
          </ul>
          <p className="text-ink-2">
            Total de sinais: {signals.length} · Taxa geral de resposta da marca:{' '}
            <XIndicatorValue
              indicatorKey={buildXCompetitorKey(name, 'signals/replyRate')}
            />
          </p>
        </>
      )}
    </section>
  )
}
