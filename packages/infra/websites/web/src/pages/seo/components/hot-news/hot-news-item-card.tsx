import { formatCalendarDate } from '@/pages/search-performance/utils/format-snapshot-values'
import type { HotNewsItem } from '@/pages/seo/utils/hot-news-types'

type HotNewsItemCardProps = {
  item: HotNewsItem
}

export function HotNewsItemCard({ item }: HotNewsItemCardProps) {
  return (
    <li className="grid grid-cols-[96px_minmax(0,1.15fr)_minmax(0,0.85fr)] gap-4 border-t border-line py-2.5">
      <div className="grid content-start gap-0.5">
        <span className="text-[12.5px] font-semibold tabular-nums text-ink-2">{formatCalendarDate(item.publishedAt)}</span>
        <span className="text-[11.5px] leading-snug text-ink-3">{item.source}</span>
      </div>
      <div className="grid content-start gap-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <a href={item.url} target="_blank" rel="noreferrer" className="text-[13.5px] font-semibold text-brand hover:underline">
            {item.title}
          </a>
          {!item.isVerified && (
            <span className="rounded-full border border-attention px-1.5 py-px text-[10.5px] font-bold text-attention">
              não verificada
            </span>
          )}
        </span>
        <span className="text-[12.5px] leading-snug text-ink-2">
          <b className="font-semibold text-ink">Por que importa:</b> {item.whyItMatters}
        </span>
      </div>
      <div className="grid content-start gap-0.5 rounded-2 bg-bg px-2.5 py-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wide text-ink-3">Gancho sugerido</span>
        <span className="text-[12.5px] leading-snug">{item.hook}</span>
      </div>
    </li>
  )
}
