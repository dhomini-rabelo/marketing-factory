import { useState } from 'react'
import type { AnalysisConclusion } from '@/api/models/linkedin-analysis'
import { AnalysisEvidence } from '@/pages/channel/linkedin/components/analysis/analysis-evidence'
import { FindingMark } from '@/pages/channel/linkedin/components/analysis/finding-mark'

type ConclusionCardProps = {
  position: number
  conclusion: AnalysisConclusion
}

function ConclusionCard({ position, conclusion }: ConclusionCardProps) {
  const [isOpen, setIsOpen] = useState(false)
  const evidenceCount = conclusion.evidences.length

  return (
    <li data-conclusao={position} className="grid gap-2 rounded-3 bg-card p-3.5 shadow-1">
      <div className="grid grid-cols-[24px_minmax(0,1fr)] gap-2">
        <span className="font-brand text-[18px] font-extrabold text-brand">{position}</span>
        <div className="grid gap-1.5">
          <p className="whitespace-pre-line text-[14.5px] font-semibold leading-snug">{conclusion.text}</p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-2">
            <FindingMark kind={conclusion.kind} />
            <span>certeza {conclusion.certainty}</span>
            {evidenceCount > 0 ? (
              <button
                type="button"
                aria-expanded={isOpen}
                className="font-bold text-brand"
                onClick={() => setIsOpen((current) => !current)}
              >
                · {evidenceCount} {evidenceCount === 1 ? 'evidência' : 'evidências'} {isOpen ? '▾' : '▸'}
              </button>
            ) : (
              <span>· sem evidências citadas</span>
            )}
          </p>
        </div>
      </div>
      {isOpen && (
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-2.5 max-[819px]:grid-cols-1">
          {conclusion.evidences.map((evidence) => (
            <AnalysisEvidence key={`${evidence.ref ?? ''}-${evidence.url ?? ''}-${evidence.statement}`} evidence={evidence} />
          ))}
        </div>
      )}
    </li>
  )
}

export function AnalysisConclusions({ conclusions }: { conclusions: AnalysisConclusion[] }) {
  return (
    <ol className="grid gap-2">
      {conclusions.map((conclusion, index) => (
        <ConclusionCard key={conclusion.text} position={index + 1} conclusion={conclusion} />
      ))}
    </ol>
  )
}
