import type { TiktokCompetitorAd } from '@/api/models/tiktok-round-data'
import { quoteOpening } from '@/pages/channel/tiktok/components/chapters/content/quote-opening'
import { EvidenceLine } from '@/pages/channel/tiktok/components/shared/evidence-line'

export function CompetitorsAdProof({ ad }: { ad: TiktokCompetitorAd }) {
  const { opening, evidence } = ad

  if (evidence.origin !== 'annotation') return null

  return (
    <div className="grid gap-0.5">
      <p className="text-[12px] font-semibold">{quoteOpening(opening)}</p>
      <EvidenceLine evidence={evidence} linkLabel="ver anúncio (pode ter saído do ar)" />
    </div>
  )
}
