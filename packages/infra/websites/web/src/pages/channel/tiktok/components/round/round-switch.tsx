import type { TiktokRoundSummary } from '@/api/models/tiktok'
import { scrollToSection } from '@/layout/utils/scroll-to-section'
import { useTiktokRoundId } from '@/pages/channel/tiktok/hooks/use-tiktok-round-id'
import { selectTiktokRoundId } from '@/pages/channel/tiktok/utils/round-selection'
import { formatCalendarDay } from '@/pages/project/utils/format-date'

const COVERAGE_ID = 'coleta'

export function RoundSwitch({ rounds }: { rounds: TiktokRoundSummary[] }) {
  const { state, actions } = useTiktokRoundId()
  const roundId = selectTiktokRoundId(rounds, state.roundId)
  const selected = rounds.find((round) => round.id === roundId)

  return (
    <>
      <select
        aria-label="Rodada"
        value={selected?.id ?? ''}
        className="rounded-1 border border-line bg-card px-1.5 py-1 font-semibold"
        onChange={(event) => actions.setRoundId(event.target.value)}
      >
        {!selected && (
          <option value="" disabled>
            Escolha a rodada
          </option>
        )}
        {rounds.map((round) => (
          <option key={round.id} value={round.id}>
            Rodada {formatCalendarDay(round.collectedAt)}
          </option>
        ))}
      </select>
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
