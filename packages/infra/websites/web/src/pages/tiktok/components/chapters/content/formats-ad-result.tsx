import { describeClickRange } from '@/pages/tiktok/components/chapters/content/describe-click-range'
import { ItemQuote } from '@/pages/tiktok/components/shared/item-quote'
import { ValueText } from '@/pages/tiktok/components/shared/value-text'
import type { AnnotatedItem } from '@/pages/tiktok/utils/annotated-items'
import { NOT_INFORMED } from '@/pages/tiktok/utils/round-values'

export function FormatsAdResult({ item }: { item: AnnotatedItem }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_190px] gap-3 border-t border-line pt-1.5">
      <ItemQuote item={item} />
      <dl className="grid grid-cols-[52px_minmax(0,1fr)] content-start gap-x-1.5 text-[11.5px]">
        <dt className="text-ink-3">curtidas</dt>
        <dd className="tabular-nums">
          <ValueText value={item.likes ?? { missing: NOT_INFORMED }} fallback="sem dado" />
        </dd>
        <dt className="text-ink-3">cliques</dt>
        <dd>
          <ValueText value={describeClickRange(item.clickRank ?? { missing: NOT_INFORMED })} fallback="sem dado" />
        </dd>
      </dl>
    </li>
  )
}
