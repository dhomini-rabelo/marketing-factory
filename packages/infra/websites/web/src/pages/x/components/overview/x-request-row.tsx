import { XDetails } from '@/pages/x/components/common/x-details'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XSignalCard } from '@/pages/x/components/common/x-signal-card'
import type { XRequestTopic } from '@/pages/x/utils/x-requests'

type XRequestRowProps = {
  topic: XRequestTopic
}

export function XRequestRow({ topic }: XRequestRowProps) {
  const [newest] = topic.signals

  return (
    <XDetails
      summary={
        <span className="[overflow-wrap:anywhere]">
          <span className="font-semibold">{topic.label}</span>
          <span className="text-ink-2">
            {' · '}
            <XIndicatorValue indicatorKey={topic.countKey} />
            {topic.signals.length === 1 ? ' sinal' : ' sinais'}
          </span>
          <span className="block">“{newest.quotePt ?? newest.quote}”</span>
        </span>
      }
    >
      <ul aria-label={`Frases: ${topic.label}`} className="grid gap-3">
        {topic.signals.map((signal) => (
          <XSignalCard key={signal.id} owner="Categoria" signal={signal} />
        ))}
      </ul>
    </XDetails>
  )
}
