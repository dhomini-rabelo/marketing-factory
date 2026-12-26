import { Fragment } from 'react'
import { cn } from '@/layout/utils/styles'
import { FormatChip } from '@/pages/channel/linkedin/components/format-chip'
import { MetricValue } from '@/pages/channel/linkedin/components/metric-value'
import { PostFullText } from '@/pages/channel/linkedin/components/post-full-text'
import { formatPostDate, splitTitle } from '@/pages/channel/linkedin/utils/calculos'
import type { LinkedinPost } from '@/api/models/linkedin-competitor'
import { CELL_CLASS, NUMBER_CELL_CLASS } from '@/pages/seo/utils/table-styles'

type PostsTableRowProps = {
  post: LinkedinPost
  isOpen: boolean
  onToggle: () => void
}

export function PostsTableRow({ post, isOpen, onToggle }: PostsTableRowProps) {
  const text = splitTitle(post.text)

  return (
    <Fragment>
      <tr data-post={post.url} className={cn(!post.reactions && 'text-ink-2')}>
        <td className={cn(CELL_CLASS, 'max-w-[460px]')}>
          <button type="button" className="text-left font-semibold" onClick={onToggle}>
            {text.title}
          </button>
          {text.rest && !isOpen && <span className="mt-0.5 line-clamp-1 block text-xs text-ink-2">{text.rest}</span>}
          {(post.isPinned || post.isRepost) && (
            <span className="mt-0.5 block text-[11px] font-semibold text-attention">
              {post.isPinned ? 'fixado' : 'repost de outra página'} · fora das contas de ritmo e média
            </span>
          )}
        </td>
        <td className={CELL_CLASS}>
          <FormatChip format={post.format} />
        </td>
        <td className={CELL_CLASS}>{formatPostDate(post.publishedAt)}</td>
        <td className={NUMBER_CELL_CLASS}><MetricValue value={post.reactions} /></td>
        <td className={NUMBER_CELL_CLASS}><MetricValue value={post.comments} /></td>
        <td className={NUMBER_CELL_CLASS}><MetricValue value={post.reposts} /></td>
        <td className={CELL_CLASS}>
          <a href={post.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">abrir</a>
        </td>
      </tr>
      {isOpen && (
        <tr>
          <td colSpan={7} className="bg-code-bg px-4 py-3">
            <PostFullText post={post} />
          </td>
        </tr>
      )}
    </Fragment>
  )
}
