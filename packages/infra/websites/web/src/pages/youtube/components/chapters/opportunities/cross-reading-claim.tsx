import type { Claim } from '@/api/models/youtube-research-chapters'
import { EvidenceList } from '@/pages/youtube/components/study/evidence-list'

type CrossReadingClaimProps = {
  title: string
  claim: Claim
}

export function CrossReadingClaim({ title, claim }: CrossReadingClaimProps) {
  return (
    <div role="group" aria-label={title} className="grid min-w-0 content-start gap-2">
      <h5 className="text-[11px] font-bold uppercase text-ink-3">{title}</h5>
      <p className="font-semibold leading-snug">{claim.text}</p>
      <EvidenceList evidences={claim.evidences} />
    </div>
  )
}
