import { listCountedPeriods } from '@/pages/channel/tiktok/components/chapters/summary/utils/describe-profile-cells'
import type { MeasuredProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import { formatDay } from '@/pages/channel/tiktok/utils/number-format'

export function SummaryReadPeriod({ measured }: { measured: MeasuredProfile }) {
  return (
    <>
      <span className="block text-[11.5px] text-ink-3">
        lida em {formatDay(measured.reading.readDay)}
      </span>
      {listCountedPeriods(measured.rhythm).map((period) => (
        <span key={period} className="block text-[11.5px] text-ink-3">
          {period}
        </span>
      ))}
    </>
  )
}
