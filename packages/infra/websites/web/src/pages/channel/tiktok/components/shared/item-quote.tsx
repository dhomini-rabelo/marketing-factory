import { quoteOpening } from '@/pages/channel/tiktok/components/chapters/content/quote-opening'
import { describeFormat, type AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import { isWebUrl } from '@/pages/channel/tiktok/utils/round-values'

export function ItemQuote({ item }: { item: AnnotatedItem }) {
  const url = item.evidence.origin === 'example' ? null : item.evidence.url

  return (
    <div className="grid content-start gap-0.5">
      <p className="text-[13px] leading-snug text-ink">{quoteOpening(item.opening)}</p>
      <p className="flex flex-wrap items-baseline gap-x-1 text-[11px] text-ink-3">
        <span className="font-semibold text-ink-2">{item.publisher}</span>
        <span>· {describeFormat(item)}</span>
        {url && isWebUrl(url) && (
          <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
            abrir
          </a>
        )}
      </p>
    </div>
  )
}
