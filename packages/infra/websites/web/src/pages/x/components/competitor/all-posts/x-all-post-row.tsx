import type { XCompetitor } from '@/api/models/x'
import type { XPost } from '@/api/models/x-competitor'
import { cn } from '@/layout/utils/styles'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XAllPostDetails } from '@/pages/x/components/competitor/all-posts/x-all-post-details'
import { X_ALL_POSTS_COLUMNS_CLASS_NAME } from '@/pages/x/components/competitor/all-posts/x-all-posts-class-names'
import {
  X_TABLE_CELL_LABEL_CLASS_NAME,
  X_TABLE_ROW_CLASS_NAME,
} from '@/pages/x/components/competitor/x-table-class-names'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_NOT_CALCULATED } from '@/pages/x/utils/format-x-number'
import { listXPostTags } from '@/pages/x/utils/x-all-posts'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_FORMAT_LABELS, X_OPENING_LABELS } from '@/pages/x/utils/x-labels'
import { describeXMultiple, X_MULTIPLE_SUFFIX } from '@/pages/x/utils/x-posts'

type XAllPostRowProps = {
  competitor: XCompetitor
  post: XPost
}

export function XAllPostRow({ competitor, post }: XAllPostRowProps) {
  const { indicators } = useXRound()
  const indicator = indicators?.posts.find((item) => item.url === post.url)
  const tags = listXPostTags(post, indicator?.ageDays)
  const multiple = describeXMultiple(post, indicators)
  const shortMultiple = multiple.replace(X_MULTIPLE_SUFFIX, '')
  const isUncompared = multiple === X_NOT_CALCULATED

  return (
    <li className={X_TABLE_ROW_CLASS_NAME}>
      <XDetails
        focusKey={buildXPostFocusKey(post.url)}
        summary={
          <span
            className={cn(
              'inline-grid w-[calc(100%-1.5rem)] align-top',
              X_ALL_POSTS_COLUMNS_CLASS_NAME,
            )}
          >
            {isUncompared ? (
              <span className="text-ink-2">sem comparação</span>
            ) : (
              <strong>
                {shortMultiple}
                {shortMultiple !== multiple && (
                  <span className="sm:sr-only">{X_MULTIPLE_SUFFIX}</span>
                )}
              </strong>
            )}
            <span className="block">
              <span className="block text-xs text-ink-2">
                {formatXDate(post.publishedAt)}
                {tags.map((tag) => (
                  <span key={tag} className="ml-1.5 inline-block rounded-full bg-code-bg px-2">
                    {tag}
                  </span>
                ))}
              </span>
              <span
                lang={post.language ?? undefined}
                className={cn('line-clamp-2', isUncompared && 'font-bold')}
              >
                {post.text}
              </span>
            </span>
            <span className="block">
              <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>Formato: </span>
              {X_FORMAT_LABELS[post.format]}
            </span>
            <span className="block">
              <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>Tema: </span>
              {post.theme ?? 'sem tema'}
            </span>
            <span className="block">
              <span className={X_TABLE_CELL_LABEL_CLASS_NAME}>Abertura: </span>
              {X_OPENING_LABELS[post.opening]}
            </span>
          </span>
        }
      >
        <XAllPostDetails competitor={competitor} post={post} />
      </XDetails>
    </li>
  )
}
