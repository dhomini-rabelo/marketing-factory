import { XStageStatus } from '@/api/models/x'
import type { XGap } from '@/api/models/x-round-document'
import { XProofDetails } from '@/pages/x/components/chapters/gaps/x-proof-details'
import { XReason } from '@/pages/x/components/common/x-reason'
import { X_GAP_STRENGTH_LABELS } from '@/pages/x/utils/x-labels'

type XGapsProps = {
  gaps: XGap[]
}

export function XGaps({ gaps }: XGapsProps) {
  return (
    <div className="grid min-w-0 items-start gap-2.5 text-[13px] sm:grid-cols-2">
      {gaps.map((gap, index) => (
        <article
          key={index}
          aria-label={gap.title}
          className="min-w-0 rounded-3 bg-card shadow-1 [overflow-wrap:anywhere]"
        >
          <div className="grid gap-1.5 px-3.5 py-2.5">
            <p>
              <span className="font-semibold">{gap.title}</span>
              <span className="text-ink-2">
                {' '}
                · prova {X_GAP_STRENGTH_LABELS[gap.strength]}
              </span>
            </p>
            <p>{gap.why}</p>
            <p className="font-semibold text-ink-2">O que derrubaria isto</p>
            {gap.couldBeWrong ? (
              <p>{gap.couldBeWrong}</p>
            ) : (
              <XReason field="couldBeWrong" stage={XStageStatus.NOT_STARTED} />
            )}
          </div>
          <XProofDetails evidence={gap.evidence} />
        </article>
      ))}
    </div>
  )
}
