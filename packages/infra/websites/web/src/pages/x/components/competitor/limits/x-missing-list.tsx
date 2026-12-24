import type { XLimits } from '@/api/models/x-competitor'
import { XDetails } from '@/pages/x/components/common/x-details'
import { getXMissingFieldLabel } from '@/pages/x/utils/x-limits'

type XMissingListProps = {
  missing: XLimits['missing']
}

export function XMissingList({ missing }: XMissingListProps) {
  return (
    <div className="grid gap-1">
      <h4 className="font-bold">O que faltou</h4>
      {missing.length === 0 && <p className="text-ink-2">Nada faltou</p>}
      {missing.length > 0 && (
        <div className="rounded-2 bg-card shadow-1">
          {missing.map((item, index) => (
            <XDetails key={index} summary={getXMissingFieldLabel(item.field)}>
              <p>{item.reason}</p>
            </XDetails>
          ))}
        </div>
      )}
    </div>
  )
}
