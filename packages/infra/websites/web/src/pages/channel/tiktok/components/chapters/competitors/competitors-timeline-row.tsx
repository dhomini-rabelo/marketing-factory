import { TiktokAccountConfirmation } from '@/api/models/tiktok-round-data'
import { CompetitorsWeekBars } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-week-bars'
import type { TimelineRow } from '@/pages/channel/tiktok/components/chapters/competitors/utils/timeline-rows'
import { describeUnmeasured, UNCONFIRMED_ACCOUNT } from '@/pages/channel/tiktok/utils/describe-readings'
import { formatCount } from '@/pages/channel/tiktok/utils/number-format'

type CompetitorsTimelineRowProps = { row: TimelineRow; highestCount: number }

function describeReadTotal(weeklyCounts: (number | null)[]): string {
  const readCounts = weeklyCounts.filter((count) => count !== null)

  if (readCounts.length === 0) return ''

  const total = readCounts.reduce((sum, count) => sum + count, 0)

  return formatCount(total, 'vídeo', 'vídeos')
}

export function CompetitorsTimelineRow({ row, highestCount }: CompetitorsTimelineRowProps) {
  const { brand, weeklyCounts } = row

  return (
    <li className="grid grid-cols-[96px_minmax(0,1fr)_72px] items-end gap-2">
      <span className="grid text-[13px] font-bold">
        {brand.brand}
        {brand.profile?.confirmation === TiktokAccountConfirmation.UNCONFIRMED && (
          <span className="text-[11.5px] font-bold text-ink-2">{UNCONFIRMED_ACCOUNT}</span>
        )}
      </span>
      {weeklyCounts ? (
        <CompetitorsWeekBars weeklyCounts={weeklyCounts} highestCount={highestCount} />
      ) : (
        <span className="flex h-10 items-center text-[12px] text-ink-3">
          {brand.measured?.reading.hasNoVideos ? 'nenhum vídeo no perfil' : describeUnmeasured(brand)}
        </span>
      )}
      <span className="text-right text-[12px] text-ink-2">
        {weeklyCounts && describeReadTotal(weeklyCounts)}
      </span>
    </li>
  )
}
