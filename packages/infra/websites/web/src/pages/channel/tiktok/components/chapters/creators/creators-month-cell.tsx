import { NONE_FOUND } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-frequency'
import { formatCount, formatNumber } from '@/pages/channel/tiktok/utils/number-format'
import type { UgcCount } from '@/pages/channel/tiktok/utils/ugc-months'

export function CreatorsMonthCell({ count, showsAccounts }: { count: UgcCount; showsAccounts?: boolean }) {
  if (count.videos === 0) {
    return <td className="py-1.5 pr-2 align-top text-ink-3">{NONE_FOUND}</td>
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
