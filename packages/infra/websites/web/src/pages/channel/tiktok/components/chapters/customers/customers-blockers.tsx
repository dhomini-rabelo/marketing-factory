import { TiktokEvidenceMarket, type TiktokWebEvidence } from '@/api/models/tiktok-round-data'
import { OpenList, type OpenItem } from '@/pages/channel/tiktok/components/shared/open-list'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

const toItem = (blocker: TiktokWebEvidence, index: number): OpenItem => ({
  id: `${index}:${blocker.url}`,
  title: blocker.statement,
  note: blocker.sourceName,
  evidences: [blocker],
})

export function CustomersBlockers({ blockers }: { blockers: TiktokWebEvidence[] }) {
  const { round } = useTiktokRound()
  const absence = describeWebAbsence(round)
  const isBrazil = (blocker: TiktokWebEvidence) => blocker.market === TiktokEvidenceMarket.BRAZIL

  return (
    <div className="grid grid-cols-2 gap-3">
      <OpenList
        heading="Trava a adoção no Brasil (não é frase de cliente)"
        items={blockers.filter(isBrazil).map(toItem)}
        emptyText={absence}
      />
      <OpenList
        heading="Trava a adoção no exterior ou país não informado (não é frase de cliente)"
        items={blockers.filter((blocker) => !isBrazil(blocker)).map(toItem)}
        emptyText={absence}
      />
    </div>
  )
}
