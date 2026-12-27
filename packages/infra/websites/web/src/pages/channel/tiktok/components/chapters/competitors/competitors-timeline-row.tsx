import { cn } from '@/layout/utils/styles'
import { TIMELINE_COLUMNS_CLASS_NAME } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-timeline-class-names'
import { CompetitorsWeekBars } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-week-bars'
import { isUnconfirmedAccount } from '@/pages/channel/tiktok/components/chapters/competitors/utils/name-brand'
import { summarizeReadWeeks } from '@/pages/channel/tiktok/components/chapters/competitors/utils/summarize-read-weeks'
import type { TimelineRow } from '@/pages/channel/tiktok/components/chapters/competitors/utils/timeline-rows'
import { describeUnmeasured, UNCONFIRMED_ACCOUNT } from '@/pages/channel/tiktok/utils/describe-readings'

type CompetitorsTimelineRowProps = { row: TimelineRow; highestCount: number }

export function CompetitorsTimelineRow({ row, highestCount }: CompetitorsTimelineRowProps) {
  const { brand, weeklyCounts } = row
  const readTotal = weeklyCounts && summarizeReadWeeks(weeklyCounts)

  return (
    <li className={cn(TIMELINE_COLUMNS_CLASS_NAME, 'items-end')}>
      <span className="grid text-[13px] font-bold">
        {brand.brand}
        {isUnconfirmedAccount(brand) && (
          <span className="text-[11.5px] font-bold text-ink-2">{UNCONFIRMED_ACCOUNT}</span>
        )}
      </span>
      {weeklyCounts && brand.measured ? (
        <CompetitorsWeekBars
          weeklyCounts={weeklyCounts}
          highestCount={highestCount}
          readDay={brand.measured.reading.readDay}
        />
      ) : (
        <span className="flex h-10 items-center text-[12px] text-ink-3">
          {brand.measured?.reading.hasNoVideos ? 'nenhum vídeo no perfil' : describeUnmeasured(brand)}
        </span>
      )}
      <span className="text-right text-[12px] text-ink-2">
        {readTotal && (
          <>
            <span className="block">{readTotal.videos}</span>
            <span className="block whitespace-nowrap text-[11px] text-ink-3">{readTotal.weeks}</span>
          </>
        )}
      </span>
    </li>
  )
}
