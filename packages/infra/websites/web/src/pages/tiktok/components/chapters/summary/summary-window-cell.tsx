import { describeUnreadWindow } from '@/pages/tiktok/utils/describe-readings'
import { formatNumber } from '@/pages/tiktok/utils/number-format'
import type { PostWindow } from '@/pages/tiktok/utils/posting-rhythm'
import type { ProfileReading } from '@/pages/tiktok/utils/profile-reading'

type SummaryWindowCellProps = { reading: ProfileReading; window: PostWindow }

export function SummaryWindowCell({ reading, window }: SummaryWindowCellProps) {
  return (
    <td className="py-2 pr-2">
      {window.count === null ? (
        <span className="block text-[11.5px] leading-tight text-ink-2">
          {describeUnreadWindow(reading).replace('lido desde', 'lido\u00a0desde')}
        </span>
      ) : (
        <b>{formatNumber(window.count)}</b>
      )}
    </td>
  )
}
