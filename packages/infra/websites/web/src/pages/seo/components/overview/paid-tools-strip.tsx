import { UNAVAILABLE_PAID_METRICS } from '@/pages/seo/utils/overview-paid-metrics'

const PAID_TOOL_REASON = 'indisponível sem ferramenta paga'

type PaidToolsStripProps = {
  items?: string[]
  reason?: string
}

export function PaidToolsStrip({ items = UNAVAILABLE_PAID_METRICS, reason = PAID_TOOL_REASON }: PaidToolsStripProps) {
  return (
    <div data-secao="indisponivel" className="mt-2.5 flex flex-wrap items-center gap-2 text-[12.5px] text-ink-3">
      <span className="font-bold text-ink-2">Esta tela não sabe</span>
      {items.map((item) => (
        <span key={item} className="inline-flex items-center gap-1.5 rounded-full bg-line px-3 py-0.5 font-semibold text-ink-3">
          {item}
          <em className="font-medium not-italic text-ink-3">{reason}</em>
        </span>
      ))}
    </div>
  )
}
