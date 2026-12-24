import { NewsBadge } from '@/pages/seo/components/post-calendar/news-badge'
import { PostStatusBadge } from '@/pages/seo/components/post-calendar/post-status-badge'
import { buildMonthGrid } from '@/pages/seo/utils/build-month-grid'
import { formatMonthLabel, getCalendarMonth } from '@/pages/seo/utils/post-calendar-month'
import type { PlannedPost, PostCalendar } from '@/pages/seo/utils/post-calendar-types'
import { cn } from '@/layout/utils/styles'

type PostCalendarMonthProps = {
  calendar: PostCalendar
  onOpenPost: (post: PlannedPost) => void
}

const WEEKDAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export function PostCalendarMonth({ calendar, onOpenPost }: PostCalendarMonthProps) {
  const { year, monthIndex } = getCalendarMonth(calendar)
  const days = buildMonthGrid(year, monthIndex)
  const monthLabel = formatMonthLabel(year, monthIndex, calendar.posts.length)

  return (
    <article className="grid gap-3 rounded-3 bg-card p-4 shadow-1">
      <h3 className="text-[15px] font-bold">{monthLabel}</h3>
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-2 border border-line bg-line">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label} className="bg-bg px-2 py-1 text-[12px] font-semibold text-ink-3">
            {label}
          </span>
        ))}
        {days.map((day) => (
          <div
            key={day.date}
            data-date={day.date}
            className={cn('grid min-h-[76px] content-start gap-1 p-1.5', day.isCurrentMonth ? 'bg-card' : 'bg-bg/70')}
          >
            <span className={cn('text-[12px] font-semibold tabular-nums', day.isCurrentMonth ? 'text-ink-2' : 'text-ink-3/50')}>
              {day.dayOfMonth}
            </span>
            {day.isCurrentMonth &&
              calendar.posts
                .filter((post) => post.date === day.date)
                .map((post) => (
                  <div
                    key={`${post.date}-${post.title}`}
                    className="grid gap-1 rounded-1 bg-brand-soft px-1.5 py-1 text-[11.5px] font-semibold leading-snug text-brand-deep"
                  >
                    <button
                      type="button"
                      title={`${post.title} · ${post.mainQuery}`}
                      className="grid gap-1 text-left"
                      onClick={() => onOpenPost(post)}
                    >
                      <span className="line-clamp-2">{post.title}</span>
                      <PostStatusBadge isGenerated={post.isGenerated} className="px-1.5 py-px text-[10.5px]" />
                    </button>
                    {post.newsUrl && <NewsBadge url={post.newsUrl} />}
                  </div>
                ))}
          </div>
        ))}
      </div>
    </article>
  )
}
