import type { XGap } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XSpacesPart } from '@/pages/x/components/overview/x-spaces-part'
import { X_GAP_STRENGTH_LABELS } from '@/pages/x/utils/x-labels'

type XGapsProps = {
  gaps: XGap[]
}

export function XGaps({ gaps = [] }: XGapsProps) {
  return (
    <XSpacesPart title="Espaços">
      {gaps.length === 0 && <XReason field="gaps" />}
      {gaps.length > 0 && (
        <div className="min-w-0 rounded-3 bg-card text-[13px] shadow-1">
          {gaps.map((gap, index) => (
            <XDetails
              key={index}
              summary={
                <span className="[overflow-wrap:anywhere]">
                  <span className="font-semibold">{gap.title}</span>
                  <span className="text-ink-2">
                    {' '}
                    · prova {X_GAP_STRENGTH_LABELS[gap.strength]}
                  </span>
                  <span className="block">{gap.why}</span>
                </span>
              }
            >
              {gap.evidence.length === 0 && <XReason field="evidence" />}
              <XProofList evidence={gap.evidence} />
            </XDetails>
          ))}
        </div>
      )}
    </XSpacesPart>
  )
}
