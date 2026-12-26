import { useState } from 'react'
import { RoundScriptBlocks } from '@/pages/channel/tiktok/components/round/round-script-blocks'
import { SCRIPT_BLOCKS } from '@/pages/channel/tiktok/utils/script-blocks'

const QUERY_COUNT = SCRIPT_BLOCKS.reduce((sum, block) => sum + block.queries.length, 0)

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
        {isOpen ? '▾' : '▸'} Roteiro das {QUERY_COUNT} consultas
      </button>
      {isOpen && <RoundScriptBlocks />}
    </div>
  )
}
