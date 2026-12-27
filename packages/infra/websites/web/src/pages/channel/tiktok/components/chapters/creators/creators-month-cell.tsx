import {
  NONE_FOUND,
  NOT_COLLECTED,
} from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-frequency'
import { formatCount, formatNumber } from '@/pages/channel/tiktok/utils/number-format'
import type { UgcCount } from '@/pages/channel/tiktok/utils/ugc-months'

type CreatorsMonthCellProps = { count: UgcCount | null; showsAccounts?: boolean }

export function CreatorsMonthCell({ count, showsAccounts }: CreatorsMonthCellProps) {
  if (count === null || count.videos === 0) {
    const absence = count === null ? NOT_COLLECTED : NONE_FOUND

    return <td className="py-1.5 pr-2 align-top text-ink-3">{absence}</td>
  }

  return (
    <td className="py-1.5 pr-2 align-top">
      pelo menos {formatNumber(count.videos)}
      {showsAccounts && (
        <span className="block text-[11.5px] text-ink-3">
          {formatCount(count.accounts, 'conta', 'contas')}
        </span>
      )}
    </td>
  )
}
