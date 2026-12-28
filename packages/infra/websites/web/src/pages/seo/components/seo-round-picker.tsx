import { useParams } from 'react-router'
import { RoundSelect } from '@/layout/components/research/round-select'
import { useSeoRoundsData } from '@/layout/hooks/api/use-seo-rounds-data'
import { LATEST_ROUND, useSeoRoundId } from '@/pages/seo/hooks/use-seo-round-id'
import { buildSeoRoundOptions } from '@/pages/seo/utils/build-seo-round-options'

export function SeoRoundPicker() {
  const { projectId = '' } = useParams()
  const roundsRequest = useSeoRoundsData(projectId)
  const { state, actions } = useSeoRoundId()
  const rounds = roundsRequest.state.data ?? []
  const selected = rounds.find((round) => round.id === state.roundId || (state.roundId === LATEST_ROUND && round.isLatest))

  if (!selected) return null

  return (
    <div className="max-w-full min-w-0">
      <RoundSelect options={buildSeoRoundOptions(rounds)} selectedId={selected.id} onSelect={actions.setRoundId} />
    </div>
  )
}
