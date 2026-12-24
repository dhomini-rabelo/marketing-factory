import type { XCompetitor } from '@/api/models/x'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XSeal } from '@/pages/x/components/common/x-seal'
import { toXEvidence } from '@/pages/x/utils/x-proofs'

type XConclusionsProps = {
  competitor: XCompetitor
}

export function XConclusions({ competitor }: XConclusionsProps) {
  if (competitor.summary.length === 0) {
    return <XReason field="summary" limits={competitor.limits} />
  }

  return (
    <div className="grid gap-2">
      <p>
        <XSeal kind="reading" />
      </p>
      <ul aria-label="Conclusões" className="grid items-start gap-3 md:grid-cols-2">
        {competitor.summary.map((item, index) => (
          <li key={index} className="rounded-2 bg-card shadow-1 [overflow-wrap:anywhere]">
            <div className="grid gap-1.5 px-3.5 py-3">
              <p className="font-bold">{item.claim}</p>
              <p>Para o Cally: {item.useForUs}</p>
            </div>
            <XDetails summary="Ver os posts e as frases">
              <XProofList
                evidence={toXEvidence(item.evidenceUrls)}
                competitor={competitor.name}
              />
            </XDetails>
          </li>
        ))}
      </ul>
    </div>
  )
}
