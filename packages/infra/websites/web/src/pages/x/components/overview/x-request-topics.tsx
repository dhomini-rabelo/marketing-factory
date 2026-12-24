import { useState } from 'react'
import type { XSignal } from '@/api/models/x-competitor'
import { cn } from '@/layout/utils/styles'
import { X_REQUEST_COLUMNS_CLASS_NAME } from '@/pages/x/components/overview/x-request-class-names'
import { XRequestRow } from '@/pages/x/components/overview/x-request-row'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXIndicatorFocusKey } from '@/pages/x/utils/x-focus-key'
import { listXRequestTopics, X_VISIBLE_REQUEST_TOPICS } from '@/pages/x/utils/x-requests'

type XRequestTopicsProps = {
  signals: XSignal[]
}

export function XRequestTopics({ signals }: XRequestTopicsProps) {
  const { indicators } = useXRound()
  const { focusKey } = useXNavigation()
  const [isExpanded, setIsExpanded] = useState(false)
  const topics = listXRequestTopics(signals, indicators?.indicators ?? [])
  const hidden = topics.slice(X_VISIBLE_REQUEST_TOPICS)
  const isFocusHidden = hidden.some(
    (topic) => buildXIndicatorFocusKey(topic.countKey) === focusKey,
  )
  const showsAll = isExpanded || isFocusHidden
  const shown = showsAll ? topics : topics.slice(0, X_VISIBLE_REQUEST_TOPICS)

  return (
    <div className="min-w-0 rounded-3 bg-card text-[13px] shadow-1">
      <div
        aria-hidden
        className={cn(
          'hidden border-b border-line py-2 pr-3.5 pl-[2.375rem] text-xs font-semibold text-ink-3 sm:grid',
          X_REQUEST_COLUMNS_CLASS_NAME,
        )}
      >
        <span>Assunto</span>
        <span>Sinais</span>
        <span>Frase</span>
      </div>
      <div>
      {shown.map((topic) => (
        <XRequestRow key={topic.countKey} topic={topic} />
      ))}
      </div>
      {!showsAll && hidden.length > 0 && (
        <button
          type="button"
          className="w-full border-t border-line px-3.5 py-2.5 text-left font-semibold text-brand"
          onClick={() => setIsExpanded(true)}
        >
          ver os outros {hidden.length}
        </button>
      )}
    </div>
  )
}
