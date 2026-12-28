import type { TiktokRoundSummary } from '@/api/models/tiktok'
import { RoundSelect } from '@/layout/components/research/round-select'
import { scrollToSection } from '@/layout/utils/scroll-to-section'
import { useTiktokRoundId } from '@/pages/channel/tiktok/hooks/use-tiktok-round-id'
import { buildTiktokRoundOptions } from '@/pages/channel/tiktok/utils/build-tiktok-round-options'
import { selectTiktokRoundId } from '@/pages/channel/tiktok/utils/round-selection'

const COVERAGE_ID = 'coleta'

export function RoundSwitch({ rounds }: { rounds: TiktokRoundSummary[] }) {
  const { state, actions } = useTiktokRoundId()
  const roundId = selectTiktokRoundId(rounds, state.roundId)
  const selected = rounds.find((round) => round.id === roundId)

  return (
    <>
      <RoundSelect
        options={buildTiktokRoundOptions(rounds)}
        selectedId={selected?.id ?? null}
        onSelect={actions.setRoundId}
      />
      {selected && (
        <button
          type="button"
          className="text-ink-2 underline decoration-line underline-offset-4"
          onClick={() => scrollToSection(COVERAGE_ID)}
        >
          <b className="text-ink">
            {selected.done} de {selected.total}
          </b>{' '}
          consultas
        </button>
      )}
    </>
  )
}
