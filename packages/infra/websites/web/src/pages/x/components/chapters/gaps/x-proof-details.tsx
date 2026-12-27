import type { XEvidence } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { XReason } from '@/pages/x/components/common/x-reason'

type XProofDetailsProps = {
  evidence: XEvidence[]
}

export function XProofDetails({ evidence }: XProofDetailsProps) {
  const label = evidence.length === 1 ? '1 prova' : `${evidence.length} provas`

  return (
    <XDetails summary={<span className="font-semibold text-brand">Ver {label}</span>}>
      {evidence.length === 0 && <XReason field="evidence" />}
      <XProofList evidence={evidence} />
    </XDetails>
  )
}
