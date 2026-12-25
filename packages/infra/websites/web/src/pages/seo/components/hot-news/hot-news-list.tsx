import { HOT_NEWS_WINDOW_DAYS } from '@/layout/utils/prompts/hot-news-limits'
import { HotNewsItemCard } from '@/pages/seo/components/hot-news/hot-news-item-card'
import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'
import type { HotNewsResearch } from '@/pages/seo/utils/hot-news-types'

type HotNewsListProps = {
  research: HotNewsResearch
}

export function HotNewsList({ research }: HotNewsListProps) {
  if (research.items.length === 0) {
    return (
      <p className="rounded-2 border border-dashed border-line bg-bg p-3.5 text-[13px] text-ink-2">
        Nenhuma notícia do nicho nos {HOT_NEWS_WINDOW_DAYS} dias até {formatCalendarDate(research.windowEnd)}
      </p>
    )
  }

  return (
    <ul aria-label="Notícias da pesquisa" className="grid">
      {research.items.map((item) => (
        <HotNewsItemCard key={item.url} item={item} />
      ))}
    </ul>
  )
}
