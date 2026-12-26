import { EvidenceStack, type OpenEvidence } from '@/pages/channel/tiktok/components/shared/evidence-stack'

export type OpenItem = {
  id: string
  tag?: string
  title: string
  note?: string
  evidences: OpenEvidence[]
}

export function OpenListItem({ item }: { item: OpenItem }) {
  return (
    <li className="border-t border-line first:border-t-0">
      <details className="py-1.5">
        <summary className="cursor-pointer text-[13px] leading-snug">
          {item.tag && <span className="mr-1.5 text-[11px] font-bold uppercase text-ink-3">{item.tag}</span>}
          <span className="font-semibold">{item.title}</span>
          {item.note && <span className="text-[12px] text-ink-3"> · {item.note}</span>}
        </summary>
        <div className="pt-2 pl-4">
          <EvidenceStack evidences={item.evidences} />
        </div>
      </details>
    </li>
  )
}
