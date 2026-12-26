import { TiktokCallToAction, type TiktokCompetitorAd } from '@/api/models/tiktok-round-data'
import { quoteOpening } from '@/pages/channel/tiktok/components/chapters/content/quote-opening'
import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import { describeFormat } from '@/pages/channel/tiktok/utils/annotated-items'
import { isExample, isWebUrl, readListed } from '@/pages/channel/tiktok/utils/round-values'

const UNNOTED_CALLS: string[] = [TiktokCallToAction.UNKNOWN, 'não anotada']

export function CompetitorsAdQuote({ ad }: { ad: TiktokCompetitorAd }) {
  const { opening, sheet, callToAction, evidence } = ad
  const call = readListed(callToAction)
  const url = evidence.origin === 'annotation' ? evidence.url : null

  return (
    <div className="grid gap-0.5">
      <p className="text-[13px] font-bold leading-snug">{quoteOpening(opening)}</p>
      <p className="text-[11px] leading-snug text-ink-3">
        {describeFormat(ad)} · {readListed(sheet.tone)} · {sheet.theme.text}
        {!UNNOTED_CALLS.includes(call) && ` · chamada: ${call}`}
        {url && isWebUrl(url) && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            className="ml-1.5 font-semibold text-brand"
          >
            ver anúncio (pode ter saído do ar)
          </a>
        )}
        {evidence.origin === 'annotation' && isExample(evidence) && (
          <span className="ml-1.5">
            <SourceMark kind="example" />
          </span>
        )}
      </p>
      {evidence.origin !== 'annotation' && (
        <div onClick={(event) => event.stopPropagation()}>
          <EvidenceView evidence={evidence} />
        </div>
      )}
    </div>
  )
}
