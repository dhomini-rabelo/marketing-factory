import { cn } from '@/layout/utils/styles'
import { ANALYSIS_MARKS, type AnalysisMarkKind } from '@/pages/channel/linkedin/utils/analysis-labels'

export function FindingMark({ kind }: { kind: AnalysisMarkKind }) {
  const { label, className } = ANALYSIS_MARKS[kind]

  return (
    <span
      data-marca={kind}
      className={cn('inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-bold', className)}
    >
      {label}
    </span>
  )
}
