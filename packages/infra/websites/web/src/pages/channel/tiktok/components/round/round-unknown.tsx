import { useTiktokRoundId } from '@/pages/channel/tiktok/hooks/use-tiktok-round-id'

export function RoundUnknown() {
  const { actions } = useTiktokRoundId()

  return (
    <div role="alert" className="grid justify-items-start gap-3">
      <p className="font-semibold text-attention">Esta rodada não existe.</p>
      <button
        type="button"
        className="rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1"
        onClick={() => actions.setRoundId(null)}
      >
        Abrir a mais recente
      </button>
    </div>
  )
}
