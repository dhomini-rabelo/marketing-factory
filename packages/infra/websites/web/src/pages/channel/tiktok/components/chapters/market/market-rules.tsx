import { TiktokRuleSubject, type TiktokRule } from '@/api/models/tiktok-round-data'
import { OpenTable } from '@/pages/channel/tiktok/components/shared/open-table'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const COLUMNS = [{ label: 'Ponto' }, { label: 'De onde vem', width: 170 }]

export function MarketRules({ rules }: { rules: TiktokRule[] }) {
  const { round } = useTiktokRound()
  const absence = describeWebAbsence(round)

  return Object.values(TiktokRuleSubject).map((subject) => (
    <div key={subject} className="grid gap-1">
      <h4 className="text-[13px] font-bold first-letter:uppercase">{subject}</h4>
      <OpenTable
        label={`Regras: ${subject}`}
        columns={COLUMNS}
        rows={rules
          .filter((rule) => rule.subject === subject)
          .map((rule, position) => ({
            id: `${rule.point}:${position}`,
            label: rule.point,
            cells: [<span className="font-normal">{rule.point}</span>, rule.origin],
            evidences: [rule.evidence],
          }))}
        emptyText={absence}
      />
    </div>
  ))
}
