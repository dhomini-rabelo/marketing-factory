import { useRef } from 'react'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import { ScriptBlockTable } from '@/pages/channel/tiktok/components/script-block-table'
import { buildResearchScript } from '@/pages/channel/tiktok/utils/build-research-script'
import { SCRIPT_BLOCKS } from '@/pages/channel/tiktok/utils/script-blocks'

export function RoundScriptBlocks() {
  const textRef = useRef<HTMLPreElement>(null)
  const text = buildResearchScript()
  const total = SCRIPT_BLOCKS.reduce((sum, block) => sum + block.queries.length, 0)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="w-full sm:w-80 [&>div]:mt-0">
        <pre ref={textRef} className="sr-only">
          {text}
        </pre>
        <CopyButton
          textToCopy={text}
          selectableRef={textRef}
          label={`Copiar o roteiro inteiro (${total} consultas)`}
          variant="secondary"
        />
      </div>
      {SCRIPT_BLOCKS.map((block) => (
        <div key={block.title} className="grid grid-cols-[minmax(0,1fr)] gap-2">
          <p className="text-[14px] font-bold">{block.title}</p>
          <ScriptBlockTable block={block} />
        </div>
      ))}
    </div>
  )
}
