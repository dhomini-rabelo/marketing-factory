import type { ReactElement } from 'react'
import type { Competitor } from '@/api/models/competitor'
import { TiktokRoundStatus, type TiktokRoundDetails } from '@/api/models/tiktok'
import { TiktokQueryStatus, type TiktokRoundData } from '@/api/models/tiktok-round-data'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { makeTiktokRoundData } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { TiktokRoundContext, type TiktokRoundContextValue } from '@/pages/channel/tiktok/contexts/tiktok-round-context'
import { SCRIPT_BLOCKS } from '@/pages/channel/tiktok/utils/script-blocks'

type TiktokRoundDetailsOptions = {
  data?: Partial<TiktokRoundData>
  round?: Partial<TiktokRoundDetails>
}

type RenderTiktokRoundOptions = TiktokRoundDetailsOptions & {
  projectId?: string
  competitors?: Competitor[]
  hasCompetitorsError?: boolean
  isNotCollected?: boolean
}

export function makeTiktokRoundDetails({ data, round }: TiktokRoundDetailsOptions = {}): TiktokRoundDetails {
  const roundData = makeTiktokRoundData(data)
  const reported = new Set(roundData.queries.map((query) => query.number))
  const done = new Set(
    roundData.queries.filter((query) => query.status === TiktokQueryStatus.DONE).map((query) => query.number),
  )
  const numbers = SCRIPT_BLOCKS.flatMap((block) => block.queries.map((query) => query.number))
  const missingQueries = numbers.filter((number) => !reported.has(number))

  return {
    id: 'round-1',
    collectedAt: roundData.collectedAt,
    createdAt: `${roundData.collectedAt}T12:00:00.000Z`,
    savedAt: `${roundData.collectedAt}T12:00:00.000Z`,
    status: missingQueries.length === 0 ? TiktokRoundStatus.COMPLETE : TiktokRoundStatus.PARTIAL,
    done: done.size,
    total: numbers.length,
    missingQueries,
    blocks: SCRIPT_BLOCKS.map((block) => ({
      block: block.title,
      done: block.queries.filter((query) => done.has(query.number)).length,
      total: block.queries.length,
    })),
    data: roundData,
    ...round,
  }
}

export function renderTiktokRound(ui: ReactElement, options: RenderTiktokRoundOptions = {}) {
  const value: TiktokRoundContextValue = {
    projectId: options.projectId ?? 'p1',
    round: makeTiktokRoundDetails(options),
    competitors: options.competitors ?? [],
    hasCompetitorsError: options.hasCompetitorsError ?? false,
    isNotCollected: options.isNotCollected ?? false,
  }
  const view = renderWithProviders(<TiktokRoundContext.Provider value={value}>{ui}</TiktokRoundContext.Provider>)

  return { ...view, value }
}
