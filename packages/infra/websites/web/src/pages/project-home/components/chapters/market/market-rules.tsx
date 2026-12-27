import type { MarketOverviewChapter } from '@/api/models/market-research'
import { EvidenceTable } from '@/layout/components/research/evidence-table'
import { useResearchScope } from '@/layout/contexts/research-scope-context'
import { formatMarket } from '@/layout/utils/research/research-scope'
import { RULE_ORIGIN_LABELS, RULE_SUBJECT_LABELS } from '@/pages/project-home/utils/market-labels'

const SUBJECTS = ['product_use', 'advertising'] as const

export function MarketRules({ rules }: { rules: MarketOverviewChapter['rules'] }) {
  const { markets } = useResearchScope()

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
                cells: [rule.point, RULE_ORIGIN_LABELS[rule.origin], formatMarket(markets, rule.market)],
                evidences: [rule.evidence],
              }))}
          />
        </div>
      ))}
    </>
  )
}
