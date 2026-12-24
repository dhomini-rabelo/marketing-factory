import { type XCreatorsDocument, XEvidenceKind } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XCreatorsBlock } from '@/pages/x/components/creators/x-creators-block'
import { toXEvidence } from '@/pages/x/utils/x-proofs'

type XCreatorsLearnedProps = {
  creators: XCreatorsDocument
}

const MAX_CONCLUSIONS = 5

export function XCreatorsLearned({ creators }: XCreatorsLearnedProps) {
  const { summary, limits } = creators

  if (summary.length === 0) {
    return (
      <XCreatorsBlock title="O que aprendemos">
        <XReason field="summary" limits={limits} />
      </XCreatorsBlock>
    )
  }

  return (
    <XCreatorsBlock title="O que aprendemos" isReading>
      <ul aria-label="Conclusões" className="grid items-start gap-3 md:grid-cols-2">
        {summary.slice(0, MAX_CONCLUSIONS).map((item, index) => (
          <li key={index} className="rounded-2 bg-card shadow-1 [overflow-wrap:anywhere]">
            <div className="grid gap-1.5 px-3.5 py-3">
              <p className="font-bold">{item.claim}</p>
              <p>Para o Cally: {item.useForUs}</p>
            </div>
            <XDetails summary="Vídeos que provam">
              {item.evidenceUrls.length > 0 ? (
                <XProofList evidence={toXEvidence(item.evidenceUrls, XEvidenceKind.VIDEO)} />
              ) : (
                <XReason field="summary.evidenceUrls" limits={limits} />
              )}
            </XDetails>
          </li>
        ))}
      </ul>
    </XCreatorsBlock>
  )
}
