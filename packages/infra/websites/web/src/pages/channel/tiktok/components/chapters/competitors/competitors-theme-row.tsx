import { describeMedian } from '@/pages/channel/tiktok/utils/describe-readings'
import { formatNumber } from '@/pages/channel/tiktok/utils/number-format'
import type { PostGroup } from '@/pages/channel/tiktok/utils/post-groups'
import { compareViews } from '@/pages/channel/tiktok/utils/view-comparison'

type CompetitorsThemeRowProps = { group: PostGroup; readTotal: number }

export function CompetitorsThemeRow({ group, readTotal }: CompetitorsThemeRowProps) {
  const { withoutViewsTotal } = compareViews(group.posts)

  return (
    <tr className="border-t border-line">
      <th scope="row" className="break-words py-1.5 pr-2 text-left font-semibold">
        {group.label}
      </th>
      <td className="py-1.5 pr-2">
        {formatNumber(group.posts.length)} de {formatNumber(readTotal)}
      </td>
      <td className="py-1.5 pr-2 font-bold">
        {describeMedian(group.posts)}
        {withoutViewsTotal > 0 && (
          <span className="block text-[11.5px] font-normal text-ink-3">
            {formatNumber(withoutViewsTotal)} sem visualização, fora da conta
          </span>
        )}
      </td>
      <td className="py-1.5 pr-2">
        <a href={group.example.url} target="_blank" rel="noreferrer" className="font-bold text-brand">
          abrir no TikTok
        </a>
      </td>
    </tr>
  )
}
