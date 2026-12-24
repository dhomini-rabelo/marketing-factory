import { XCreatorsLearned } from '@/pages/x/components/creators/x-creators-learned'
import { XCreatorsToContact }from '@/pages/x/components/creators/x-creators-to-contact'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { describeXEmptyCreators } from '@/pages/x/utils/x-round-state'

export function XCreatorsTab() {
  const { round } = useXRound()
  const emptyText = describeXEmptyCreators(round.creators)

  return (
    <section aria-label="Criadores" className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <div>
        <h2 className="text-lg font-bold">Criadores</h2>
        <p className="text-[13px] text-ink-2">
          Vídeos publicados no X, 12 meses, português e inglês
        </p>
        {emptyText && <p className="mt-2 text-ink-2">{emptyText}</p>}
      </div>
      {round.creators && (
        <>
          <XCreatorsToContact />
          <XCreatorsLearned creators={round.creators} />
        </>
      )}
    </section>
  )
}
