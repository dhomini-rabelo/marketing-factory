import type { TiktokEvidence } from '@/api/models/tiktok-round-data'
import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'

export type OpenEvidence = TiktokEvidence & { product?: string }

export function EvidenceStack({ evidences }: { evidences: OpenEvidence[] }) {
  return (
    <div className="grid gap-2">
      {evidences.map((evidence, index) => (
        <div key={`${evidence.origin}-${index}`} className="grid gap-0.5">
          {evidence.product && <p className="text-[11px] font-bold uppercase text-ink-3">{evidence.product}</p>}
          <EvidenceView evidence={evidence} />
        </div>
      ))}
    </div>
  )
}
