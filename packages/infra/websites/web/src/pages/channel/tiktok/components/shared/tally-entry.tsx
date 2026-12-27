import { ItemQuote } from '@/pages/channel/tiktok/components/shared/item-quote'
import type { AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import { pluralize } from '@/pages/channel/tiktok/utils/describe-count'

type TallyEntryProps = {
  label: string
  count: string
  flag?: string
  items: AnnotatedItem[]
}

export function TallyEntry({ label, count, flag, items }: TallyEntryProps) {
  return (
    <li className="grid grid-cols-[176px_minmax(0,1fr)] gap-3 border-t border-line pt-1.5">
      <div className="grid content-start gap-0.5">
        <p className="text-[12.5px] font-bold leading-snug">{label}</p>
        <p className="text-[11px] tabular-nums text-ink-3">{count}</p>
        {flag && <p className="text-[11px] font-semibold text-attention">{flag}</p>}
      </div>
      <div className="grid content-start gap-1.5">
        {items.slice(0, 1).map((item) => (
          <ItemQuote key={item.id} item={item} />
        ))}
        {items.length > 1 && (
          <details>
            <summary className="cursor-pointer text-[11.5px] font-semibold text-brand">
              ver mais {pluralize(items.length - 1, 'frase')}
            </summary>
            <div className="grid gap-1.5 pt-1.5">
              {items.slice(1).map((item) => (
                <ItemQuote key={item.id} item={item} />
              ))}
            </div>
          </details>
        )}
      </div>
    </li>
  )
}
