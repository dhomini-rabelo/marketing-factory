import { useState } from 'react'
import { XCreatorsLearned } from '@/pages/x/components/creators/x-creators-learned'
import { XCreatorsList } from '@/pages/x/components/creators/x-creators-list'
import { XCreatorsMatrix } from '@/pages/x/components/creators/x-creators-matrix'
import { XCreatorsModels } from '@/pages/x/components/creators/x-creators-models'
import { XCreatorsQuestions } from '@/pages/x/components/creators/x-creators-questions'
import { XCreatorsSearches } from '@/pages/x/components/creators/x-creators-searches'
import { XCreatorsToContact }from '@/pages/x/components/creators/x-creators-to-contact'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { summarizeXCreatorsVolume, type XCreatorsFilter } from '@/pages/x/utils/x-creators'
import { describeXEmptyCreators } from '@/pages/x/utils/x-round-state'

export function XCreatorsTab() {
  const { round } = useXRound()
  const [filter, setFilter] = useState<XCreatorsFilter | null>(null)
  const emptyText = describeXEmptyCreators(round.creators)

  return (
    <section aria-label="Criadores" className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <div>
        <h2 className="text-lg font-bold">Criadores</h2>
        <p className="text-[13px] text-ink-2">
          Vídeos publicados no X, 12 meses, português e inglês
        </p>
        {round.creators && round.creators.creators.length > 0 && (
          <p className="text-[13px] text-ink-2">
            {summarizeXCreatorsVolume(round.creators.creators)}
          </p>
        )}
        {emptyText && <p className="mt-2 text-ink-2">{emptyText}</p>}
      </div>
      {round.creators && (
        <>
          <XCreatorsToContact />
          <XCreatorsLearned creators={round.creators} />
          <XCreatorsMatrix creators={round.creators} selected={filter} onSelect={setFilter} />
          <XCreatorsModels creators={round.creators} />
          <XCreatorsList
            creators={round.creators}
            filter={filter}
            onClearFilter={() => setFilter(null)}
          />
          <XCreatorsQuestions creators={round.creators} />
          <XCreatorsSearches creators={round.creators} />
        </>
      )}
    </section>
  )
}
