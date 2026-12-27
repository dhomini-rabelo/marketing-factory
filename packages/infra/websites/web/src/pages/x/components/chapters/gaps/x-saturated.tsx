import type { XSaturatedItem } from '@/api/models/x-round-document'
import { XProofDetails } from '@/pages/x/components/chapters/gaps/x-proof-details'

type XSaturatedProps = {
  items: XSaturatedItem[]
}

export function XSaturated({ items }: XSaturatedProps) {
  return (
    <div className="grid min-w-0 items-start gap-2.5 text-[13px] sm:grid-cols-2">
      {items.map((item, index) => (
        <article
          key={index}
          aria-label={item.title}
          className="min-w-0 rounded-3 bg-card shadow-1 [overflow-wrap:anywhere]"
        >
          <div className="grid gap-1.5 px-3.5 py-2.5">
            <p className="font-semibold">{item.title}</p>
            <p>{item.why}</p>
          </div>
          <XProofDetails evidence={item.evidence} />
        </article>
      ))}
    </div>
  )
}
