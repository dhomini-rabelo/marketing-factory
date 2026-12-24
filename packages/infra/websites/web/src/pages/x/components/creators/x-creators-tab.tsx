import { useXRound } from '@/pages/x/contexts/x-round-context'
import { describeXEmptyCreators } from '@/pages/x/utils/x-round-state'

export function XCreatorsTab() {
  const { round } = useXRound()
  const emptyText = describeXEmptyCreators(round.creators)

  return (
    <section aria-label="Criadores">
      <h2 className="text-lg font-bold">Criadores</h2>
      {emptyText && <p className="mt-2 text-ink-2">{emptyText}</p>}
    </section>
  )
}
