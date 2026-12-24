import type { Finding } from '@/api/models/youtube-research-chapters'
import { EvidenceList } from '@/pages/youtube/components/study/evidence-list'
import { CERTAINTY_LABELS, EVIDENCE_MARKET_LABELS } from '@/pages/youtube/utils/study-labels'

export function FindingItem({ finding }: { finding: Finding }) {
  return (
    <li className="border-t border-line first:border-t-0">
      <details className="py-1.5">
        <summary className="cursor-pointer text-[13px] leading-snug">
          {finding.tag && <span className="mr-1.5 text-[11px] font-bold uppercase text-ink-3">{finding.tag}</span>}
          <span className="font-semibold">{finding.title}</span>
          {finding.reach && <span className="text-[12px] text-ink-3"> · {finding.reach}</span>}
        </summary>
        <div className="grid gap-2 pl-4 pt-2">
          <p className="text-[12px] text-ink-2">
            Certeza {CERTAINTY_LABELS[finding.certainty]} · {EVIDENCE_MARKET_LABELS[finding.market]}
          </p>
          {finding.counterpoint && (
            <p className="text-[12px] text-ink-2">
              <b className="text-ink">O que enfraquece:</b> {finding.counterpoint}
            </p>
          )}
          <EvidenceList evidences={finding.evidences} />
        </div>
      </details>
    </li>
  )
}
