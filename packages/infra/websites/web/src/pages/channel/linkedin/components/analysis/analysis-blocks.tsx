import type { AnalysisBlock } from '@/api/models/linkedin-analysis'
import { AnalysisEvidence } from '@/pages/channel/linkedin/components/analysis/analysis-evidence'
import { AnalysisTable } from '@/pages/channel/linkedin/components/analysis/analysis-table'
import { FindingMark } from '@/pages/channel/linkedin/components/analysis/finding-mark'

function BlockView({ block }: { block: AnalysisBlock }) {
  if (block.type === 'table') {
    return <AnalysisTable caption={block.caption} columns={block.columns} rows={block.rows} />
  }
  if (block.type === 'note') {
    return <p className="whitespace-pre-line text-[12.5px] italic text-ink-2">{block.text}</p>
  }
  return (
    <div data-achado={block.kind} className="grid gap-1.5 rounded-3 bg-card p-3 shadow-1">
      <p className="flex flex-wrap items-start gap-2 text-[13.5px] leading-snug">
        <FindingMark kind={block.kind} />
        <span className="min-w-0 flex-1 whitespace-pre-line">{block.text}</span>
      </p>
      {block.evidences && block.evidences.length > 0 && (
        <div className="grid gap-2 border-t border-line pt-2">
          {block.evidences.map((evidence) => (
            <AnalysisEvidence key={`${evidence.ref ?? ''}-${evidence.url ?? ''}-${evidence.statement}`} evidence={evidence} />
          ))}
        </div>
      )}
    </div>
  )
}

export function AnalysisBlocks({ blocks }: { blocks: AnalysisBlock[] }) {
  return (
    <div className="grid gap-2.5">
      {blocks.map((block, position) => (
        <BlockView key={`${block.type}-${position}`} block={block} />
      ))}
    </div>
  )
}
