import { formatSeoDate } from '@/pages/seo/utils/format-seo-date'
import { RECENT_POSTS_WINDOW_DAYS, type RecentCompetitorPost } from '@/pages/seo/utils/recent-competitor-posts'

type RecentPostsTableProps = {
  posts: RecentCompetitorPost[]
}

const HEAD_CLASS = 'px-3 py-2 text-left text-[12px] font-bold text-ink-3'

export function RecentPostsTable({ posts }: RecentPostsTableProps) {
  return (
    <article className="overflow-hidden rounded-3 bg-card shadow-1">
      <div className="px-4 pb-2 pt-3">
        <h3 className="text-[15px] font-bold">Posts publicados recentemente</h3>
        <p className="text-[12.5px] text-ink-3">Posts dos concorrentes nos {RECENT_POSTS_WINDOW_DAYS} dias antes da coleta da rodada, do mais novo ao mais antigo</p>
      </div>
      <table aria-label="Posts publicados recentemente" className="w-full table-fixed border-collapse text-[13.5px]">
        <thead>
          <tr className="bg-bg">
            <th className={`${HEAD_CLASS} w-[160px]`}>Concorrente</th>
            <th className={HEAD_CLASS}>Post</th>
            <th className={`${HEAD_CLASS} w-[130px]`}>Tipo de página</th>
            <th className={`${HEAD_CLASS} w-[100px]`}>Publicado</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={`${post.competitorName}-${post.url}`} className="border-t border-line">
              <td className="px-3 py-2.5 font-medium">{post.competitorName}</td>
              <td className="px-3 py-2.5">
                <a href={post.url} className="block truncate text-brand hover:underline" title={post.title}>
                  {post.title}
                </a>
              </td>
              <td className="px-3 py-2.5 text-ink-2">{post.pageTypeLabel}</td>
              <td className="px-3 py-2.5 tabular-nums text-ink-2">{formatSeoDate(post.publishedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  )
}
