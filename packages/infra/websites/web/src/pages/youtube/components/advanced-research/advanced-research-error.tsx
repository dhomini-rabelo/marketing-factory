import { buildRetryLabel } from '@/layout/utils/retry-label'

type AdvancedResearchErrorProps = {
  onRetry: () => void
  isRetrying: boolean
}

export function AdvancedResearchError({ onRetry, isRetrying }: AdvancedResearchErrorProps) {
  return (
    <div role="alert" className="mt-6">
      <p className="font-semibold text-attention">Não foi possível carregar a pesquisa do YouTube.</p>
      <button type="button" className="mt-3 rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1" onClick={onRetry}>
        {buildRetryLabel(isRetrying)}
      </button>
    </div>
  )
}
