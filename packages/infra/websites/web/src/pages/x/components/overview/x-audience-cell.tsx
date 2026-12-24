import { useState } from 'react'
import { cn } from '@/layout/utils/styles'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XSignalDrawer } from '@/pages/x/components/common/x-signal-drawer'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { X_NOT_CALCULATED } from '@/pages/x/utils/format-x-number'
import {
  buildXAudienceCellKey,
  pickXAudienceTone,
  XAudienceTone,
} from '@/pages/x/utils/x-audience'

type XAudienceCellProps = {
  topic: string
  competitorName: string
  maximum: number
}

const TONE_CLASS_NAMES: Record<XAudienceTone, string> = {
  [XAudienceTone.STRONG]: 'bg-brand text-white',
  [XAudienceTone.MEDIUM]: 'bg-brand/30',
  [XAudienceTone.SOFT]: 'bg-brand-soft',
  [XAudienceTone.NONE]: '',
}

export function XAudienceCell({ topic, competitorName, maximum }: XAudienceCellProps) {
  const { indicators } = useXRound()
  const [isOpen, setIsOpen] = useState(false)
  const indicatorKey = buildXAudienceCellKey(competitorName, topic)
  const value = indicators?.indicators.find((item) => item.key === indicatorKey)?.value ?? null

  return (
    <>
      <button
        type="button"
        aria-label={`${topic} · ${competitorName}: ${value ?? X_NOT_CALCULATED}`}
        className={cn(
          'w-full rounded-1 py-1.5 text-[13px] font-bold focus-visible:outline-2 focus-visible:outline-brand',
          TONE_CLASS_NAMES[pickXAudienceTone(value ?? 0, maximum)],
        )}
        onClick={() => setIsOpen(true)}
      >
        <XIndicatorValue indicatorKey={indicatorKey} />
      </button>
      {isOpen && (
        <XSignalDrawer
          topic={topic}
          competitorName={competitorName}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  )
}
