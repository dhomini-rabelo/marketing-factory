import { NewsBadge } from '@/pages/seo/components/post-calendar/news-badge'
import { PostStatusBadge } from '@/pages/seo/components/post-calendar/post-status-badge'
import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'
import type { PlannedPost, PostCalendar } from '@/pages/seo/utils/post-calendar-types'
import { formatGeneratedCount } from '@/pages/seo/utils/format-generated-count'

type PostCalendarPlanProps = {
  calendar: PostCalendar
  onOpenPost: (post: PlannedPost) => void
}

const HEAD_CLASS = 'px-3 py-2 text-left text-[12px] font-bold text-ink-3'

export function PostCalendarPlan({ calendar, onOpenPost }: PostCalendarPlanProps) {
  return (
    <article className="overflow-hidden rounded-3 bg-card shadow-1">
      <div className="px-4 pb-2 pt-3">
        <h3 className="text-[15px] font-bold">Pauta do mês</h3>
        <p className="text-[12.5px] text-ink-3">
          Gerado em {formatCalendarDate(calendar.generatedAt)} · {formatGeneratedCount(calendar.posts)}
        </p>
      </div>
      <table aria-label="Pauta do mês" className="w-full table-fixed border-collapse text-[13.5px]">
        <thead>
          <tr className="bg-bg">
            <th className={`${HEAD_CLASS} w-[64px]`}>Data</th>
            <th className={`${HEAD_CLASS} w-[96px]`}>Status</th>
            <th className={HEAD_CLASS}>Post</th>
            <th className={`${HEAD_CLASS} w-[190px]`}>Consulta principal</th>
            <th className={`${HEAD_CLASS} w-[110px]`}>Intenção</th>
            <th className={`${HEAD_CLASS} w-[110px]`}>Tipo</th>
            <th className={`${HEAD_CLASS} w-[220px]`}>Motivo</th>
          </tr>
        </thead>
        <tbody>
          {calendar.posts.map((post) => (
            <tr
              key={`${post.date}-${post.title}`}
              className="cursor-pointer border-t border-line hover:bg-bg"
              onClick={(event) => {
                if (!(event.target instanceof Element) || !event.target.closest('a')) onOpenPost(post)
              }}
            >
              <td className="px-3 py-2 tabular-nums text-ink-2">{formatCalendarDate(post.date).slice(0, 5)}</td>
              <td className="px-3 py-2">
                <PostStatusBadge isGenerated={post.isGenerated} />
              </td>
              <td className="px-3 py-2 font-medium">
                <span className="flex min-w-0 items-center gap-1.5">
                  <button type="button" className="truncate text-left" title={post.title}>
                    {post.title}
                  </button>
                  {post.newsUrl && <NewsBadge url={post.newsUrl} />}
                </span>
              </td>
              <td className="truncate px-3 py-2 text-ink-2" title={post.mainQuery}>
                {post.mainQuery}
              </td>
              <td className="truncate px-3 py-2 text-ink-2" title={post.intent}>
                {post.intent}
              </td>
              <td className="truncate px-3 py-2 text-ink-2" title={post.type}>
                {post.type}
              </td>
              <td className="truncate px-3 py-2 text-[12.5px] text-ink-3" title={post.reason}>
                {post.reason}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  )
}
