import type { Claim } from '@/api/models/youtube-research-chapters'
import { EvidenceList } from '@/layout/components/research/evidence-list'
import { formatCount } from '@/pages/seo/utils/format-count'

export function SpaceClaim({ claim }: { claim: Claim }) {
  return (
    <>
      <p>{claim.text}</p>
      {claim.evidences.length > 0 && (
        <details>
          <summary className="cursor-pointer font-semibold text-brand">
            ver {formatCount(claim.evidences.length, 'evidência', 'evidências')}
          </summary>
          <div className="pt-2">
            <EvidenceList evidences={claim.evidences} />
          </div>
        </details>
      )}
    </>
  )
}
