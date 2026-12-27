import { useRef, type ReactNode } from 'react'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import { ScriptBlockTable } from '@/pages/channel/tiktok/components/script-block-table'
import { buildResearchScript } from '@/pages/channel/tiktok/utils/build-research-script'
import type { ResearchScript } from '@/pages/channel/tiktok/utils/script-blocks'

type RoundScriptBlocksProps = {
  script: ResearchScript
  action?: ReactNode
}

export function RoundScriptBlocks({ script, action }: RoundScriptBlocksProps) {
  const textRef = useRef<HTMLPreElement>(null)
  const text = buildResearchScript(script)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="w-full sm:w-80 [&>div]:mt-0">
          <pre ref={textRef} className="sr-only">
            {text}
          </pre>
          <CopyButton
            textToCopy={text}
            selectableRef={textRef}
            label={`Copiar o roteiro inteiro (${script.countLabel})`}
            variant="secondary"
          />
        </div>
        {action && <div className="ml-auto">{action}</div>}
      </div>
      {script.blocks.map((block) => (
        <div key={block.title} className="grid grid-cols-[minmax(0,1fr)] gap-2">
          <p className="text-[14px] font-bold">{block.title}</p>
          <ScriptBlockTable block={block} script={script} />
        </div>
      ))}
    </div>
  )
}
