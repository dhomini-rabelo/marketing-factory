import { TiktokStatementKind } from '@/api/models/tiktok-round-data'
import { ABSENCE_CLASSES } from '@/pages/channel/tiktok/components/chapters/content/content-class-names'
import { describeAccount } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import { KindChip } from '@/pages/channel/tiktok/components/shared/kind-chip'
import { type CategorySearch } from '@/pages/channel/tiktok/utils/category-searches'
import {
  describeBrand,
  summarizeSearchAccounts,
  summarizeSearchFormats,
} from '@/pages/channel/tiktok/utils/describe-category-searches'
import { describeMedian } from '@/pages/channel/tiktok/utils/describe-readings'
import { formatNumber } from '@/pages/channel/tiktok/utils/number-format'
import { compareViews } from '@/pages/channel/tiktok/utils/view-comparison'

const CELL_CLASSES = 'py-2 pr-2 align-top'
const VALUE_COLUMNS = ['who', 'formats', 'views']

export function ContentSearchRow({ search }: { search: CategorySearch }) {
  const { term, language, videos, absence } = search
  const posts = (videos ?? []).map((video) => video.post)
  const emptyText = absence ?? (posts.length === 0 ? 'nenhum vídeo achado' : null)
  const { total, firstAccounts } = summarizeSearchAccounts(videos ?? [])
  const formats = summarizeSearchFormats(videos ?? [])
  const median = describeMedian(posts)
  const { withoutViewsTotal } = compareViews(posts)

  return (
    <tr className="border-t border-line">
      <th scope="row" className="py-2 pr-2 text-left align-top font-bold">
        {term}
      </th>
      <td className={CELL_CLASSES}>{language ?? <span className={ABSENCE_CLASSES}>termo diferente do roteiro</span>}</td>
      {emptyText !== null ? (
        VALUE_COLUMNS.map((column) => (
          <td key={column} className={CELL_CLASSES}>
            <span className={ABSENCE_CLASSES}>{emptyText}</span>
          </td>
        ))
      ) : (
        <>
          <td className={CELL_CLASSES}>
            <p>{total}</p>
            <ul className="break-words text-ink-3">
              {firstAccounts.map(({ account, brand }) => (
                <li key={account}>
                  {brand ? `${describeAccount(account)} · marca ${describeBrand(brand)}` : describeAccount(account)}
                </li>
              ))}
            </ul>
          </td>
          <td className={CELL_CLASSES}>
            {formats === null ? (
              <span className={ABSENCE_CLASSES}>formato: sem dado</span>
            ) : (
              <>
                {formats.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <KindChip kind={TiktokStatementKind.HYPOTHESIS} />
              </>
            )}
          </td>
          <td className={CELL_CLASSES}>
            {median === 'sem dado' ? (
              <span className={ABSENCE_CLASSES}>{median}</span>
            ) : (
              <>
                <p>mediana de {median}</p>
                {withoutViewsTotal > 0 && (
                  <p className="text-[11.5px] text-ink-3">
                    {formatNumber(withoutViewsTotal)} sem visualização, fora da conta
                  </p>
                )}
              </>
            )}
          </td>
        </>
      )}
    </tr>
  )
}
