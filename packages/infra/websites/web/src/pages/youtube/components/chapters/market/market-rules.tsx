import type { MarketChapter } from '@/api/models/youtube-research-chapters'
import { EvidenceTable } from '@/pages/youtube/components/study/evidence-table'
import { EVIDENCE_MARKET_LABELS, RULE_ORIGIN_LABELS, RULE_SUBJECT_LABELS } from '@/pages/youtube/utils/study-labels'

const SUBJECTS = ['recording', 'creator_advertising'] as const

export function MarketRules({ rules }: { rules: MarketChapter['rules'] }) {
  return (
    <>
      {SUBJECTS.map((subject) => (
        <div key={subject} className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
          <h4 className="text-[13px] font-bold">{RULE_SUBJECT_LABELS[subject]}</h4>
          <EvidenceTable
            label={RULE_SUBJECT_LABELS[subject]}
            columns={['Regra', 'De onde vem', 'Onde vale']}
            rows={rules
              .filter((rule) => rule.subject === subject)
              .map((rule) => ({
                id: rule.id,
                cells: [rule.point, RULE_ORIGIN_LABELS[rule.origin], EVIDENCE_MARKET_LABELS[rule.market]],
                evidences: [rule.evidence],
              }))}
          />
        </div>
      ))}
    </>
  )
}
