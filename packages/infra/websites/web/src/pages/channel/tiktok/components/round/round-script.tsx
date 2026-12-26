import { useState } from 'react'
import { RoundScriptBlocks } from '@/pages/channel/tiktok/components/round/round-script-blocks'
import { SCRIPT_QUERY_COUNT } from '@/pages/channel/tiktok/utils/script-blocks'

export function RoundScript() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <button
        type="button"
        aria-expanded={isOpen}
        className="justify-self-start text-[12.5px] font-semibold text-brand hover:underline"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? '▾' : '▸'} Roteiro das {SCRIPT_QUERY_COUNT} consultas
      </button>
      {isOpen && <RoundScriptBlocks />}
    </div>
  )
}
