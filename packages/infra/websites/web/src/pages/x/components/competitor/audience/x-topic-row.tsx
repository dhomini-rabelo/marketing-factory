import { type XPost, XSignalOrigin } from '@/api/models/x-competitor'
import { cn } from '@/layout/utils/styles'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XSignalCard } from '@/pages/x/components/common/x-signal-card'
import { X_TOPIC_COLUMNS_CLASS_NAME } from '@/pages/x/components/competitor/audience/x-audience-class-names'
import { XBrandReply } from '@/pages/x/components/competitor/audience/x-brand-reply'
import { XRepliedPost } from '@/pages/x/components/competitor/audience/x-replied-post'
import {
  X_TABLE_CELL_LABEL_CLASS_NAME,
  X_TABLE_ROW_CLASS_NAME,
} from '@/pages/x/components/competitor/x-table-class-names'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { getXPostNumber } from '@/pages/x/utils/x-focus-key'
import {
  countXBrandReplies,
  describeXSignalOrigins,
  findXTopicKeys,
  listXSignalKinds,
  type XSignalTopic,
} from '@/pages/x/utils/x-signal-topics'

type XTopicRowProps = {
  competitorName: string
  topic: XSignalTopic
  posts: XPost[]
}

export function XTopicRow({ competitorName, topic, posts }: XTopicRowProps) {
  const { indicators } = useXRound()
  const { label, signals } = topic
  const keys = findXTopicKeys(competitorName, label, indicators?.indicators ?? [])
  const [sample] = signals

  return (
    <li className={X_TABLE_ROW_CLASS_NAME}>
      <div className={cn('grid px-3.5 py-3', X_TOPIC_COLUMNS_CLASS_NAME)}>
        <div>
          <h4 className="font-bold">{label}</h4>
          <p className="text-xs text-ink-2">{listXSignalKinds(signals)}</p>
        </div>
        <p>
          <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>Sinais: </span>
          <strong>
            <XIndicatorValue indicatorKey={keys.count} />
          </strong>{' '}
          · {describeXSignalOrigins(signals)}
        </p>
        <div>
          <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>Uma frase: </span>
          <XQuote text={sample.quote} language={sample.language} translation={sample.quotePt} />
        </div>
        <div>
          {indicators && (
            <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>Resposta da marca: </span>
          )}
          <XBrandReply indicatorKey={keys.replyRate} replied={countXBrandReplies(signals)} />
        </div>
      </div>
      <XDetails summary={`Ver as frases (${signals.length})`}>
        <ul aria-label={`Frases sobre ${label}`} className="grid gap-3">
          {signals.map((signal) => (
            <XSignalCard key={signal.id} signal={signal} owner={competitorName}>
              {signal.origin === XSignalOrigin.REPLY && (
                <XRepliedPost
                  post={posts.find(
                    (post) => getXPostNumber(post.url) === getXPostNumber(signal.sourceUrl),
                  )}
                />
              )}
            </XSignalCard>
          ))}
        </ul>
      </XDetails>
    </li>
  )
}
