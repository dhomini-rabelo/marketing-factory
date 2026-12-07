import { cn } from '@/layout/utils/styles'
import { SENIORITY_LABELS, formatShare } from '@/pages/channel/linkedin/utils/calculos-pessoas'
import type { SeniorityStat } from '@/pages/channel/linkedin/utils/calculos-pessoas'

type SeniorityBarsProps = {
  totals: SeniorityStat[]
  isSmall: boolean
}

export function SeniorityBars({ totals, isSmall }: SeniorityBarsProps) {
  return (
    <div className="grid content-start gap-2 rounded-2 border border-line p-3.5">
      <h5 className="text-[12px] font-bold text-ink-3">Por nível</h5>
      <ul className="grid gap-1.5">
        {totals.map((item) => (
          <li
            key={item.seniority}
            data-nivel={item.seniority}
            className={cn('flex items-center justify-between text-[13px]', item.seniority === 'unknown' && 'italic text-ink-3')}
          >
            <span>{SENIORITY_LABELS[item.seniority]}</span>
            <span className="tabular-nums">
              <b>{item.comments}</b>
              {!isSmall && <small className="ml-1 text-ink-3">{formatShare(item.share)}</small>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
