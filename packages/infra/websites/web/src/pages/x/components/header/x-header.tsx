import { type XRoundSummary, XTool } from '@/api/models/x'
import { XCollectStrip } from '@/pages/x/components/header/x-collect-strip'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_ROUND_STATUS_LABELS, X_TOOL_LABELS } from '@/pages/x/utils/x-labels'

type XHeaderProps = {
  rounds: XRoundSummary[]
}

export function XHeader({ rounds }: XHeaderProps) {
  const { summary } = useXRound()
  const { start, end } = summary.period

  return (
    <header data-secao="barra" className="mt-2">
      <p className="text-[13px] text-ink-2">
        <span className="font-semibold text-ink">{X_ROUND_STATUS_LABELS[summary.status]}</span>
        {' · '}
        <span>
          {summary.savedCompetitorsCount} de {summary.expectedCompetitorsCount} empresas
        </span>
        {' · '}
        <span>
          {formatXDate(start)} a {formatXDate(end)}
        </span>
        {' · '}
        <span
          className={
            summary.tool === XTool.EXAMPLE
              ? 'rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand-deep'
              : undefined
          }
        >
          {X_TOOL_LABELS[summary.tool]}
        </span>
      </p>
      <XCollectStrip rounds={rounds} />
    </header>
  )
}
