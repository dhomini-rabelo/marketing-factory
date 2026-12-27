import { useRef } from 'react'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import { DataTable } from '@/pages/channel/tiktok/components/data-table'
import { ScriptQueryRow } from '@/pages/channel/tiktok/components/script-query-row'
import { buildBlockScript } from '@/pages/channel/tiktok/utils/build-research-script'
import type { ResearchScript, ScriptBlock } from '@/pages/channel/tiktok/utils/script-blocks'

const COLUMNS = [
  { label: 'Nº', width: 34 },
  { label: 'O que abrir', width: 180 },
  { label: 'País', width: 170 },
  { label: 'Palavra ou busca' },
]

type ScriptBlockTableProps = {
  block: ScriptBlock
  script: ResearchScript
}

export function ScriptBlockTable({ block, script }: ScriptBlockTableProps) {
  const textRef = useRef<HTMLPreElement>(null)
  const text = buildBlockScript(block, script)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 rounded-3 bg-card px-4 pb-3 pt-3 shadow-1">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-[1_1_20rem] break-words text-[12.5px] text-ink-2">
          <b className="text-ink">Abrir:</b> {block.open}
        </p>
        <pre ref={textRef} className="sr-only">
          {text}
        </pre>
        <CopyButton textToCopy={text} selectableRef={textRef} label={`Copiar o bloco ${block.title}`} variant="secondary" />
      </div>
      <DataTable label={block.title} columns={[...COLUMNS, { label: block.noteLabel, width: 108 }]}>
        {block.queries.map((query) => (
          <ScriptQueryRow key={query.number} block={block} script={script} query={query} />
        ))}
      </DataTable>
    </div>
  )
}
