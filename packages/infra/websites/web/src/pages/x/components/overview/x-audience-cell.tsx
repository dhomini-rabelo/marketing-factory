import { useState } from 'react'
import type { XSignal } from '@/api/models/x-competitor'
import { cn } from '@/layout/utils/styles'
import { XDrawer } from '@/pages/x/components/common/x-drawer'
import { XSignalCard } from '@/pages/x/components/common/x-signal-card'
import { listXTopicReplies, pickXAudienceTone, XAudienceTone } from '@/pages/x/utils/x-audience'

type XAudienceCellProps = {
  topic: string
  competitorName: string
  replies: XSignal[]
  maximum: number
}

const TONE_CLASS_NAMES: Record<XAudienceTone, string> = {
  [XAudienceTone.STRONG]: 'bg-brand text-white',
  [XAudienceTone.MEDIUM]: 'bg-brand/30',
  [XAudienceTone.SOFT]: 'bg-brand-soft',
  [XAudienceTone.NONE]: '',
}

export function XAudienceCell({ topic, competitorName, replies, maximum }: XAudienceCellProps) {
  const [isOpen, setIsOpen] = useState(false)
  const items = listXTopicReplies(replies, topic)

  return (
    <>
      <button
        type="button"
        aria-label={`${topic} · ${competitorName}: ${items.length}`}
        className={cn(
          'w-full rounded-1 py-1.5 text-[13px] font-bold focus-visible:outline-2 focus-visible:outline-brand',
          TONE_CLASS_NAMES[pickXAudienceTone(items.length, maximum)],
        )}
        onClick={() => setIsOpen(true)}
      >
        {items.length}
      </button>
      {isOpen && (
        <XDrawer title={`${topic.trim()} · ${competitorName}`} onClose={() => setIsOpen(false)}>
          {items.length === 0 && (
            <p className="text-ink-2">
              Respostas gravadas: {replies.length}, nenhuma sobre este assunto
            </p>
          )}
          <ul className="grid gap-3">
            {items.map((signal) => (
              <XSignalCard key={signal.id} owner={competitorName} signal={signal} />
            ))}
          </ul>
        </XDrawer>
      )}
    </>
  )
}
