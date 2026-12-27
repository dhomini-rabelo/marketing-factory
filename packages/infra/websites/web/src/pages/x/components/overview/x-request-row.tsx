import { cn } from '@/layout/utils/styles'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XSignalCard } from '@/pages/x/components/common/x-signal-card'
import { X_REQUEST_COLUMNS_CLASS_NAME } from '@/pages/x/components/overview/x-request-class-names'
import type { XRequestTopic } from '@/pages/x/utils/x-requests'

type XRequestRowProps = {
  topic: XRequestTopic
}

export function XRequestRow({ topic }: XRequestRowProps) {
  const [newest] = topic.signals

  return (
    <XDetails
      summary={
        <span
          className={cn(
            'inline-grid w-[calc(100%-1.5rem)] align-top [overflow-wrap:anywhere]',
            X_REQUEST_COLUMNS_CLASS_NAME,
          )}
        >
          <span>
            <span className="text-xs text-ink-3 sm:sr-only">Assunto: </span>
            <span className="font-semibold">{topic.label}</span>
          </span>
          <span>
            <span className="text-xs text-ink-3 sm:sr-only">Sinais: </span>
            <XIndicatorValue indicatorKey={topic.countKey} />
          </span>
          <span>
            <span className="text-xs text-ink-3 sm:sr-only">Frase: </span>
            <span>“{newest.quotePt ?? newest.quote}”</span>
          </span>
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
