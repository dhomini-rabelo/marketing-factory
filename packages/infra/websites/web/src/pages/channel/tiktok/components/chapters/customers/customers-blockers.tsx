import type { TiktokWebEvidence } from '@/api/models/tiktok-round-data'
import { OpenList } from '@/pages/channel/tiktok/components/shared/open-list'
import { useTiktokRound } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { describeWebAbsence } from '@/pages/channel/tiktok/utils/describe-web-absence'

export function CustomersBlockers({ blockers }: { blockers: TiktokWebEvidence[] }) {
  const { round } = useTiktokRound()
  const absence = describeWebAbsence(round)
  return (
    <OpenList
      heading="O que também trava a adoção (não é frase de cliente)"
      items={blockers.map((blocker, index) => ({
        id: `${index}:${blocker.url}`,
        title: blocker.statement,
        note: blocker.sourceName,
        evidences: [blocker],
      }))}
      emptyText={absence}
    />
  )
}
