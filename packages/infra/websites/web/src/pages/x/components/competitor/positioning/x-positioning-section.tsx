import type { XCompetitor } from '@/api/models/x'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XSeal } from '@/pages/x/components/common/x-seal'
import { toXEvidence } from '@/pages/x/utils/x-proofs'
import { X_POSITIONING_LINES } from '@/pages/x/utils/x-positioning'

type XPositioningSectionProps = {
  competitor: XCompetitor
}

export function XPositioningSection({ competitor }: XPositioningSectionProps) {
  return (
    <section aria-label="Posicionamento" className="grid gap-3">
      <h3 className="text-base font-bold">Posicionamento</h3>
      <p>
        <XSeal kind="reading" />
      </p>
      <div className="rounded-2 bg-card shadow-1 [overflow-wrap:anywhere]">
        {X_POSITIONING_LINES.map(({ field, label }) => {
          const claim = competitor.positioning[field]

          return (
            <XDetails
              key={field}
              summary={
                <>
                  <span className="font-bold">{label}:</span> {claim?.text ?? 'sem registro'}
                </>
              }
            >
              {claim ? (
                <XProofList
                  evidence={toXEvidence(claim.evidenceUrls)}
                  competitor={competitor.name}
                />
              ) : (
                <XReason field="positioning" limits={competitor.limits} />
              )}
            </XDetails>
          )
        })}
      </div>
    </section>
  )
}
