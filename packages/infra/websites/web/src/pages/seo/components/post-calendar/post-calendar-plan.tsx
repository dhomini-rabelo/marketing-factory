import { NewsBadge } from '@/pages/seo/components/post-calendar/news-badge'
import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'
import type { PostCalendar } from '@/pages/seo/utils/post-calendar-types'
import { SEO_CHANNEL_STYLES } from '@/pages/seo/utils/seo-channel-styles'
import { cn } from '@/layout/utils/styles'

type PostCalendarPlanProps = {
  calendar: PostCalendar
}

const HEAD_CLASS = 'px-3 py-2 text-left text-[12px] font-bold text-ink-3'

export function PostCalendarPlan({ calendar }: PostCalendarPlanProps) {
  return (
    <article className="overflow-hidden rounded-3 bg-card shadow-1">
      <div className="px-4 pb-2 pt-3">
        <h3 className="text-[15px] font-bold">Pauta do mês</h3>
        <p className="text-[12.5px] text-ink-3">Gerado em {formatCalendarDate(calendar.generatedAt)}</p>
      </div>
      <table aria-label="Pauta do mês" className="w-full table-fixed border-collapse text-[13.5px]">
        <thead>
          <tr className="bg-bg">
            <th className={`${HEAD_CLASS} w-[64px]`}>Data</th>
            <th className={`${HEAD_CLASS} w-[72px]`}>Onde</th>
            <th className={HEAD_CLASS}>Post</th>
            <th className={`${HEAD_CLASS} w-[190px]`}>Consulta principal</th>
            <th className={`${HEAD_CLASS} w-[110px]`}>Intenção</th>
            <th className={`${HEAD_CLASS} w-[110px]`}>Tipo</th>
            <th className={`${HEAD_CLASS} w-[220px]`}>Motivo</th>
          </tr>
        </thead>
        <tbody>
          {calendar.posts.map((post) => {
            const channelStyle = SEO_CHANNEL_STYLES[post.channel]
            return (
              <tr key={`${post.date}-${post.title}`} className="border-t border-line">
                <td className="px-3 py-2 tabular-nums text-ink-2">{formatCalendarDate(post.date).slice(0, 5)}</td>
                <td className="px-3 py-2">
                  <span className={cn('rounded-full px-2 py-[2px] text-[11.5px] font-bold', channelStyle.className)}>
                    {channelStyle.label}
                  </span>
                </td>
                <td className="px-3 py-2 font-medium">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate" title={post.title}>
                      {post.title}
                    </span>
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
            )
          })}
        </tbody>
      </table>
    </article>
  )
}
