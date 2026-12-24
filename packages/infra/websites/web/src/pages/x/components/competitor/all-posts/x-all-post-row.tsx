import type { XCompetitor } from '@/api/models/x'
import type { XPost } from '@/api/models/x-competitor'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XAllPostDetails } from '@/pages/x/components/competitor/all-posts/x-all-post-details'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { listXPostTags } from '@/pages/x/utils/x-all-posts'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_FORMAT_LABELS, X_OPENING_LABELS } from '@/pages/x/utils/x-labels'
import { describeXMultiple } from '@/pages/x/utils/x-posts'

type XAllPostRowProps = {
  competitor: XCompetitor
  post: XPost
}

export function XAllPostRow({ competitor, post }: XAllPostRowProps) {
  const { indicators } = useXRound()
  const indicator = indicators?.posts.find((item) => item.url === post.url)
  const tags = listXPostTags(post, indicator?.ageDays)

  return (
    <li className="border-t border-line first:border-t-0 [overflow-wrap:anywhere]">
      <XDetails
        focusKey={post.opened ? undefined : buildXPostFocusKey(post.url)}
        summary={
          <>
            <strong>{describeXMultiple(post, indicators)}</strong>
            <span className="ml-2 text-[13px] text-ink-2">
              {[
                formatXDate(post.publishedAt),
                X_FORMAT_LABELS[post.format],
                post.theme ?? 'sem tema',
                `Abertura: ${X_OPENING_LABELS[post.opening]}`,
              ].join(' · ')}
            </span>
            {tags.map((tag) => (
              <span key={tag} className="ml-1.5 rounded-full bg-code-bg px-2 text-xs">
                {tag}
              </span>
            ))}
            <span lang={post.language ?? undefined} className="line-clamp-2">
              {post.text}
            </span>
          </>
        }
      >
        <XAllPostDetails competitor={competitor} post={post} />
      </XDetails>
    </li>
  )
}
