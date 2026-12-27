import type { TiktokCompetitorSheet } from '@/api/models/tiktok-round-data'
import { CompetitorsSources } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-sources'
import { describeSearchedPages } from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'
import { PRICE_NOT_SEEN, SHEET_BLOCKS } from '@/pages/channel/tiktok/components/chapters/competitors/utils/sheet-blocks'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

export function CompetitorsSheetDetail({ sheet }: { sheet: TiktokCompetitorSheet }) {
  const { round } = useTiktokRound()
  const hasEmptyBlock = SHEET_BLOCKS.some(({ key }) => sheet[key].length === 0)

  return (
    <div className="grid gap-2 py-2">
      <p className="text-[12px] text-ink-2">
        <b className="text-ink">{sheet.certainty}</b> Não se sabe: {sheet.unknown}
      </p>
      {hasEmptyBlock && (
        <p className="text-[12px] text-ink-2 [overflow-wrap:anywhere]">
          Procurado em: {describeSearchedPages(round.data.web.pages, sheet.name)}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        {SHEET_BLOCKS.map(({ key, title }) => (
          <section key={key} aria-label={`${sheet.name}: ${title}`} className="grid content-start gap-2 rounded-1 bg-card p-2.5">
            <h4 className="text-[11px] font-bold uppercase text-ink-3">{title}</h4>
            {key === 'prices' && sheet.priceNote && <p className="text-[12px] font-semibold text-attention">{sheet.priceNote}</p>}
            {sheet[key].length === 0 && (
              <p className="text-[12.5px] font-semibold text-attention">{key === 'prices' ? PRICE_NOT_SEEN : describeWebAbsence(round, sheet.name)}</p>
            )}
            <CompetitorsSources evidences={sheet[key]} />
          </section>
        ))}
      </div>
    </div>
  )
}
