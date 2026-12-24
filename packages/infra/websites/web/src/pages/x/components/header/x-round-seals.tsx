import { XTool } from '@/api/models/x'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { X_ROUND_STATUS_LABELS } from '@/pages/x/utils/x-labels'

export function XRoundSeals() {
  const { summary } = useXRound()

  return (
    <div className="flex gap-1.5 py-1.5">
      <span className="rounded-full bg-card px-2.5 py-0.5 text-xs font-semibold shadow-1">
        {X_ROUND_STATUS_LABELS[summary.status]}
      </span>
      {summary.tool === XTool.EXAMPLE && (
        <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand-deep">
          Exemplo
        </span>
      )}
    </div>
  )
}
