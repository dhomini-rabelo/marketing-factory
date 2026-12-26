import type { MarketCustomersChapter } from '@/api/models/market-research'
import { EvidenceItem } from '@/layout/components/research/evidence-item'
import { USED_BY_LABELS } from '@/pages/project-home/utils/market-labels'

export function VocabularyItem({ entry }: { entry: MarketCustomersChapter['vocabulary'][number] }) {
  return (
    <li className="border-t border-line first:border-t-0">
      <details className="py-1.5">
        <summary className="cursor-pointer break-words text-[13px] leading-snug">
          <span className="mr-1.5 text-[11px] font-bold uppercase text-ink-3">{USED_BY_LABELS[entry.usedBy]}</span>
          <span className="font-semibold">{entry.expression}</span>
          {entry.reach && <span className="text-[12px] text-ink-3"> · {entry.reach}</span>}
          <span className="block pl-4 text-[12px] text-ink-2">
            <b className="text-ink">Revela:</b> {entry.reveals}
          </span>
        </summary>
        <div className="pl-4 pt-2">
          <EvidenceItem evidence={entry.evidence} />
        </div>
      </details>
    </li>
  )
}
