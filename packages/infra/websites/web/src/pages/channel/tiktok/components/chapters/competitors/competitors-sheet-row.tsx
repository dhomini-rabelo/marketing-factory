import type { TiktokCompetitorSheet } from '@/api/models/tiktok-round-data'
import { CompetitorsSheetDetail } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-sheet-detail'
import {
  describeSearchedPages,
} from '@/pages/channel/tiktok/components/chapters/competitors/utils/brands'
import { PRICE_NOT_SEEN } from '@/pages/channel/tiktok/components/chapters/competitors/utils/sheet-blocks'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

type CompetitorsSheetRowProps = {
  brand: string
  sheet?: TiktokCompetitorSheet
}

export function CompetitorsSheetRow({ brand, sheet }: CompetitorsSheetRowProps) {
  const { round } = useTiktokRound()
  const absence = describeWebAbsence(round, brand)

  return (
    <ExpandableRow
      label={`Ficha de ${brand}`}
      actionLabel="ficha"
      cells={[
        <span className="text-[13.5px] font-bold">{brand}</span>,
        sheet?.summary.promise || absence,
        sheet?.summary.portuguese || absence,
        sheet?.summary.price || PRICE_NOT_SEEN,
      ]}
    >
      {sheet ? (
        <CompetitorsSheetDetail sheet={sheet} />
      ) : (
        <p className="py-2 text-[12.5px] text-ink-2">
          {absence}. Procurado em: {describeSearchedPages(round.data.web.pages, brand)}
        </p>
      )}
    </ExpandableRow>
  )
}
