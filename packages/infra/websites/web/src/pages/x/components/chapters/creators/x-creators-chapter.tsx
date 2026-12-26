import { useState } from 'react'
import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { XCreatorsInside } from '@/pages/x/components/creators/x-creators-inside'
import { XCreatorsLearned } from '@/pages/x/components/creators/x-creators-learned'
import { XCreatorsList } from '@/pages/x/components/creators/x-creators-list'
import { XCreatorsMatrix } from '@/pages/x/components/creators/x-creators-matrix'
import { XCreatorsModels } from '@/pages/x/components/creators/x-creators-models'
import { XCreatorsQuestions } from '@/pages/x/components/creators/x-creators-questions'
import { XCreatorsSearches } from '@/pages/x/components/creators/x-creators-searches'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { summarizeXCreatorsVolume, type XCreatorsFilter } from '@/pages/x/utils/x-creators'
import { describeXEmptyCreators, X_WAITS_FOR_PILOT } from '@/pages/x/utils/x-round-state'

type XCreatorsChapterProps = {
  isWaitingForPilot?: boolean
}

export function XCreatorsChapter({ isWaitingForPilot = false }: XCreatorsChapterProps) {
  const { round } = useXRound()
  const [filter, setFilter] = useState<XCreatorsFilter | null>(null)
  const emptyText =
    isWaitingForPilot && !round.creators
      ? X_WAITS_FOR_PILOT
      : describeXEmptyCreators(round.creators)

  return (
    <XChapter id="creators">
      <div>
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
          <XCreatorsLearned creators={round.creators} />
          <XCreatorsMatrix creators={round.creators} selected={filter} onSelect={setFilter} />
          <XCreatorsModels creators={round.creators} />
          <XCreatorsInside creators={round.creators} />
          <XCreatorsList
            creators={round.creators}
            filter={filter}
            onClearFilter={() => setFilter(null)}
          />
          <XCreatorsQuestions creators={round.creators} />
          <XCreatorsSearches creators={round.creators} />
        </>
      )}
    </XChapter>
  )
}
