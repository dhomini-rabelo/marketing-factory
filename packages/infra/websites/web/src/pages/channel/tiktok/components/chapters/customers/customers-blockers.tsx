import type { TiktokWebEvidence } from '@/api/models/tiktok-round-data'
import { OpenList } from '@/pages/channel/tiktok/components/shared/open-list'

export function CustomersBlockers({ blockers }: { blockers: TiktokWebEvidence[] }) {
  return (
    <OpenList
      heading="O que também trava a adoção (não é frase de cliente)"
      items={blockers.map((blocker, index) => ({
        id: `${index}:${blocker.url}`,
        title: blocker.statement,
        note: blocker.sourceName,
        evidences: [blocker],
      }))}
      emptyText="não achado nas páginas abertas"
    />
  )
}
