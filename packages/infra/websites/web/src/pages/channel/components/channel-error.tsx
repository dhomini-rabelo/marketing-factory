import { buildRetryLabel } from '@/layout/utils/retry-label'

type ChannelErrorProps = {
  onRetry: () => void
  isRetrying?: boolean
}

export function ChannelError({ onRetry, isRetrying = false }: ChannelErrorProps) {
  return (
    <div role="alert">
      <p className="font-semibold text-attention">Não foi possível carregar o canal.</p>
      <button
        type="button"
        className="mt-3 rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1"
        onClick={onRetry}
      >
        {buildRetryLabel(isRetrying)}
      </button>
    </div>
  )
}
