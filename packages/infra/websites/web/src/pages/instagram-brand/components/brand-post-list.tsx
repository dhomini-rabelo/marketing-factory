import type { InstagramSheetPost } from '@/api/models/instagram'
import { formatAmount, formatDate } from '@/pages/instagram/utils/format'
import { NOT_MEASURED } from '@/pages/instagram/utils/post-labels'

function describeViews(views: number | null) {
  if (views === null) return `visualizações: ${NOT_MEASURED}`
  return formatAmount({ value: views, singular: 'visualização', plural: 'visualizações' })
}

type BrandPostListProps = {
  posts: InstagramSheetPost[]
  emptyText: string
}

export function BrandPostList({ posts, emptyText }: BrandPostListProps) {
  if (posts.length === 0) {
    return <p className="rounded-3 border border-line bg-card p-4 text-[13.5px]">{emptyText}.</p>
  }

  return (
    <ul className="grid grid-cols-2 gap-3 max-xl:grid-cols-1">
      {posts.map((post) => (
        <li key={post.code} className="grid content-start gap-2 rounded-3 bg-card p-3 text-[12.5px] shadow-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span>
              <b>{post.account ? `@${post.account}` : `post ${post.code}`}</b> · {formatDate(post.publishedAt)}
            </span>
            <a href={post.link} target="_blank" rel="noreferrer" className="font-semibold text-brand">
              abrir no Instagram
            </a>
          </div>
          <p className="tabular-nums text-ink-2">{describeViews(post.views)}</p>
        </li>
      ))}
    </ul>
  )
}
