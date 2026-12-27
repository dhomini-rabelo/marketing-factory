import { FormatsAdResult } from '@/pages/channel/tiktok/components/chapters/content/formats-ad-result'
import type { AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import { pluralize } from '@/pages/channel/tiktok/utils/describe-count'
import { MIN_SAMPLE_SIZE } from '@/pages/channel/tiktok/utils/markets'

type FormatsResultGroupProps = {
  label: string
  items: AnnotatedItem[]
}

export function FormatsResultGroup({ label, items }: FormatsResultGroupProps) {
  const [first, ...rest] = items

  return (
    <div className="grid gap-1.5">
      <h4 className="flex items-baseline gap-2 text-[12.5px] font-bold">
        {label}
        <span className="text-[11px] font-normal text-ink-3">{pluralize(items.length, 'anúncio')}</span>
        {items.length < MIN_SAMPLE_SIZE && <span className="text-[11px] text-attention">poucos para comparar</span>}
      </h4>
      <ul className="grid gap-1.5">
        <FormatsAdResult item={first} />
      </ul>
      {rest.length > 0 && (
        <details>
          <summary className="cursor-pointer text-[12px] font-semibold text-brand">ver mais {rest.length}</summary>
          <ul className="grid gap-1.5 pt-1.5">
            {rest.map((item) => (
              <FormatsAdResult key={item.id} item={item} />
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
