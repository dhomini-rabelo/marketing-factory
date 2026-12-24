import { XDetails } from '@/pages/x/components/common/x-details'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XRowFewPostsNote } from '@/pages/x/components/common/x-row-few-posts-note'
import { XCompactPostList } from '@/pages/x/components/competitor/performance/x-compact-post-list'
import { XYieldBar } from '@/pages/x/components/overview/x-yield-bar'
import { X_GROUP_COLUMNS, type XGroupRow as XGroupRowData } from '@/pages/x/utils/x-groups'

type XGroupRowProps = {
  row: XGroupRowData
  scale: number
}

export function XGroupRow({ row, scale }: XGroupRowProps) {
  return (
    <tr className="border-t border-line align-top">
      <th scope="row" className="min-w-52 text-left font-normal">
        <XDetails summary={<span className="font-bold">{row.label}</span>}>
          {row.posts.length > 0 ? (
            <XCompactPostList posts={row.posts} />
          ) : (
            <p className="text-ink-2">Nenhum post deste concorrente neste grupo</p>
          )}
        </XDetails>
        <span className="-mt-1.5 block px-3.5 pb-2.5 empty:hidden">
          <XRowFewPostsNote
            indicatorKeys={X_GROUP_COLUMNS.map(({ measure }) => `${row.keyPrefix}/${measure}`)}
          />
        </span>
        {row.isOftenAndWeak && (
          <p className="px-3.5 pb-2 text-xs font-semibold text-brand-deep">
            publica muito, rende pouco
          </p>
        )}
      </th>
      {X_GROUP_COLUMNS.map(({ measure }) => (
        <td key={measure} className="px-2.5 py-2.5">
          <span className="flex items-center gap-2">
            {measure === 'yield' && (
              <XYieldBar
                value={row.yieldValue}
                scale={scale}
                isHighlightable={row.isHighlightable}
              />
            )}
            <XIndicatorValue
              indicatorKey={`${row.keyPrefix}/${measure}`}
              isFewPostsNoteAside
            />
          </span>
        </td>
      ))}
    </tr>
  )
}
