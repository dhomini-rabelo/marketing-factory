import { NewsBadge } from '@/pages/seo/components/post-calendar/news-badge'
import { buildMonthGrid } from '@/pages/seo/utils/build-month-grid'
import { formatMonthLabel, getCalendarMonth } from '@/pages/seo/utils/post-calendar-month'
import type { PostCalendar } from '@/pages/seo/utils/post-calendar-types'
import { SEO_CHANNEL_STYLES } from '@/pages/seo/utils/seo-channel-styles'
import { cn } from '@/layout/utils/styles'

type PostCalendarMonthProps = {
  calendar: PostCalendar
}

const WEEKDAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export function PostCalendarMonth({ calendar }: PostCalendarMonthProps) {
  const { year, monthIndex } = getCalendarMonth(calendar)
  const days = buildMonthGrid(year, monthIndex)
  const monthLabel = formatMonthLabel(year, monthIndex, calendar.posts.length)

  return (
    <article className="grid gap-3 rounded-3 bg-card p-4 shadow-1">
      <div className="flex items-baseline justify-between">
        <h3 className="text-[15px] font-bold">{monthLabel}</h3>
        <ul className="flex gap-1.5">
          {Object.values(SEO_CHANNEL_STYLES).map((style) => (
            <li key={style.label} className={cn('rounded-full px-2 py-[2px] text-[11.5px] font-bold', style.className)}>
              {style.label}
            </li>
          ))}
        </ul>
      </div>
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
                    title={`${post.title} · ${post.mainQuery}`}
                    className={cn(
                      'grid gap-1 rounded-1 px-1.5 py-1 text-[11.5px] font-semibold leading-snug',
                      SEO_CHANNEL_STYLES[post.channel].className,
                    )}
                  >
                    <span className="line-clamp-2">{post.title}</span>
                    <span className="sr-only">{SEO_CHANNEL_STYLES[post.channel].label}</span>
                    {post.newsUrl && <NewsBadge url={post.newsUrl} />}
                  </div>
                ))}
          </div>
        ))}
      </div>
    </article>
  )
}
