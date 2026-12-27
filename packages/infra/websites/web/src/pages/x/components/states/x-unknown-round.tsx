import { useXRoundId } from '@/pages/x/hooks/use-x-round-id'

export function XUnknownRound() {
  const { actions } = useXRoundId()

  return (
    <div role="alert" className="mt-6">
      <p className="font-semibold text-attention">Esta rodada não existe</p>
      <button
        type="button"
        className="mt-3 rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1"
        onClick={() => actions.setRoundId(null)}
      >
        Ver a mais recente
      </button>
    </div>
  )
}
