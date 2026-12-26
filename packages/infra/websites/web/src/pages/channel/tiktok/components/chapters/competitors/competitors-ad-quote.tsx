import type { TiktokCompetitorAd } from '@/api/models/tiktok-round-data'
import { quoteOpening } from '@/pages/channel/tiktok/components/chapters/content/quote-opening'
import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'
import { describeFormat } from '@/pages/channel/tiktok/utils/annotated-items'
import { readListed } from '@/pages/channel/tiktok/utils/round-values'

export function CompetitorsAdQuote({ ad }: { ad: TiktokCompetitorAd }) {
  const { opening, sheet, callToAction, evidence } = ad

  return (
    <div className="grid gap-0.5">
      <p className="text-[13px] font-bold leading-snug">{quoteOpening(opening)}</p>
      <p className="text-[11px] leading-snug text-ink-3">
        {describeFormat(ad)} · {readListed(sheet.tone)} · {sheet.theme.text} · chamada: {readListed(callToAction)}
      </p>
      <div onClick={(event) => event.stopPropagation()}>
        <EvidenceView evidence={evidence} linkLabel="ver anúncio (pode ter saído do ar)" />
      </div>
    </div>
  )
}
