import { useState, type ReactNode } from 'react'
import { RoundScriptBlocks } from '@/pages/channel/tiktok/components/round/round-script-blocks'
import type { ResearchScript } from '@/pages/channel/tiktok/utils/script-blocks'

type RoundScriptProps = {
  script: ResearchScript
  label?: string
  action?: ReactNode
}

export function RoundScript({ script, label = script.toggleLabel, action }: RoundScriptProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <button
        type="button"
        aria-expanded={isOpen}
        className="justify-self-start text-[12.5px] font-semibold text-brand hover:underline"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? '▾' : '▸'} {label}
      </button>
      {isOpen && <RoundScriptBlocks script={script} action={action} />}
    </div>
  )
}
