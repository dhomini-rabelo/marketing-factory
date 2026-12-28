import type { ResearchDetail } from '@/api/models/research-material'
import { formatDetailValue } from '@/layout/utils/research/research-material'

export function ResearchMaterialDetails({ details }: { details: ResearchDetail[] }) {
  return (
    <dl className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-2 bg-code-bg p-3">
      {details.map((detail, position) => (
        <div key={position}>
          <dt className="text-xs text-ink-3">{detail.label}</dt>
          <dd className="whitespace-pre-line">{formatDetailValue(detail.value)}</dd>
        </div>
      ))}
    </dl>
  )
}
